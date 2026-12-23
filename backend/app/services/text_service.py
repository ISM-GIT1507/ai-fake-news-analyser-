import asyncio
import httpx
from bs4 import BeautifulSoup
from typing import Dict, Any, Optional
from app.utils.validators import validate_url_safe
from app.services.ai_service import ai_service
from app.services.fact_check_service import fact_check_service
from app.services.live_news_service import live_news_service

class TextService:
    """Handles text cleaning, URL scraping, and full pipeline analysis."""

    async def extract_article_from_url(self, url: str) -> Dict[str, Any]:
        """Safely fetch and extract clean article text from a validated URL."""
        valid_url = validate_url_safe(url)
        
        headers = {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
        }
        
        try:
            async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
                response = await client.get(valid_url, headers=headers)
                if response.status_code != 200:
                    raise Exception(f"Failed to fetch URL. HTTP status: {response.status_code}")
                html = response.text
        except Exception as e:
            raise Exception(f"Unable to access webpage: {str(e)}")

        soup = BeautifulSoup(html, "html.parser")

        # Remove clutter
        for tag in soup(["script", "style", "nav", "footer", "header", "aside", "noscript", "svg", "button", "form"]):
            tag.decompose()

        # Extract Title
        title = ""
        if soup.title and soup.title.string:
            title = soup.title.string.strip()
        elif soup.find("h1"):
            title = soup.find("h1").get_text(strip=True)

        # Extract meta description / og:title
        meta_og_title = soup.find("meta", property="og:title")
        if meta_og_title and meta_og_title.get("content"):
            title = meta_og_title["content"].strip()

        # Extract paragraphs
        paragraphs = [p.get_text(strip=True) for p in soup.find_all("p") if len(p.get_text(strip=True)) > 25]
        article_text = "\n\n".join(paragraphs)

        if len(article_text) < 100:
            # Fallback to article or main tag
            main_tag = soup.find("article") or soup.find("main")
            if main_tag:
                article_text = main_tag.get_text(separator="\n\n", strip=True)

        if len(article_text) < 60:
            raise Exception("Could not extract sufficient text content from this webpage. It may require JavaScript or authentication.")

        return {
            "url": valid_url,
            "title": title or "Scraped Web Article",
            "text": article_text[:15000] # Cap text at 15k chars
        }

    async def analyze_text(self, text: str, headline: Optional[str] = None) -> Dict[str, Any]:
        """Perform end-to-end text analysis with AI/NLP, fact check corroboration, and most relevant live news retrieval."""
        # 1. Run AI / NLP Analysis
        ai_result = await ai_service.analyze_text_content(text, headline)

        # 2. Extract top claim and run fact-check + live relevant news search in parallel
        top_claim = headline if headline else (ai_result.get("claims", [{}])[0].get("claim", text[:140]))
        search_query = headline.strip() if (headline and len(headline.strip()) >= 5) else top_claim[:160]

        fact_result, related_res = await asyncio.gather(
            fact_check_service.verify_claim(top_claim),
            live_news_service.find_most_relevant_articles(search_query, limit=6),
            return_exceptions=True
        )

        if isinstance(fact_result, Exception) or not isinstance(fact_result, dict):
            fact_result = {"sources": [], "is_conclusive": False, "stance": "neutral", "confidence_score": 50.0, "explanation": ""}
        if isinstance(related_res, Exception) or not isinstance(related_res, dict):
            related_res = {"articles": [], "encyclopedia": None}

        related_articles = related_res.get("articles", [])
        encyclopedia_summary = related_res.get("encyclopedia")

        # 3. Consolidate Evidence items
        evidence_items = []
        if fact_result.get("sources"):
            for src in fact_result["sources"]:
                evidence_items.append({
                    "claim": top_claim,
                    "source_name": src["source_name"],
                    "source_url": src.get("source_url"),
                    "evidence_summary": src["evidence_summary"],
                    "stance": src["stance"],
                    "reliability_tier": src.get("reliability_tier", "Reputable News"),
                    "publication_date": src.get("publication_date")
                })

        # 4. Synthesize final classification
        final_classification = ai_result["classification"]
        confidence_score = ai_result["confidence_score"]

        # If authoritative fact-check found a contradicting verdict with high confidence, align with it
        if fact_result.get("is_conclusive") and fact_result["stance"] == "contradicting":
            final_classification = "Potentially Misleading"
            confidence_score = max(confidence_score, fact_result["confidence_score"])
            explanation = f"{fact_result['explanation']} Additionally: {ai_result['explanation']}"
        else:
            explanation = ai_result["explanation"]

        return {
            "title": headline or (text[:60] + "..." if len(text) > 60 else text),
            "classification": final_classification,
            "confidence_score": round(confidence_score, 1),
            "sensationalism_score": ai_result.get("sensationalism_score", 0.0),
            "explanation": explanation,
            "claims": ai_result.get("claims", []),
            "evidence_items": evidence_items,
            "metadata": {
                "engine": ai_result.get("analysis_engine", "NLP Heuristics"),
                "is_demo": ai_result.get("is_demo", True),
                "demo_notice": ai_result.get("demo_notice", ""),
                "related_articles": related_articles,
                "encyclopedia_summary": encyclopedia_summary
            }
        }

text_service = TextService()
