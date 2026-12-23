import re
import html
import datetime
import urllib.parse
import xml.etree.ElementTree as ET
import httpx
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.models.news import NewsArticle

LIVE_RSS_FEEDS = [
    {
        "url": "https://feeds.bbci.co.uk/news/world/rss.xml",
        "publisher": "BBC World News",
        "publisher_tier": "Tier 1 Wire & Broadcaster",
        "publisher_score": 98.2,
        "category": "World & Geopolitics"
    },
    {
        "url": "https://feeds.bbci.co.uk/news/technology/rss.xml",
        "publisher": "BBC Technology",
        "publisher_tier": "Tier 1 Wire & Broadcaster",
        "publisher_score": 98.2,
        "category": "Technology & AI"
    },
    {
        "url": "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml",
        "publisher": "BBC Science & Environment",
        "publisher_tier": "Tier 1 Wire & Broadcaster",
        "publisher_score": 98.5,
        "category": "Science & Space"
    },
    {
        "url": "https://feeds.bbci.co.uk/news/health/rss.xml",
        "publisher": "BBC Health",
        "publisher_tier": "Tier 1 Wire & Broadcaster",
        "publisher_score": 98.4,
        "category": "Health & Medicine"
    },
    {
        "url": "https://www.theguardian.com/world/rss",
        "publisher": "The Guardian",
        "publisher_tier": "Tier 1 Independent Journalism",
        "publisher_score": 97.6,
        "category": "World & Geopolitics"
    },
    {
        "url": "https://feeds.npr.org/1001/rss.xml",
        "publisher": "NPR News",
        "publisher_tier": "Tier 1 Public Radio",
        "publisher_score": 97.8,
        "category": "World & Geopolitics"
    }
]

def clean_html(raw_html: str) -> str:
    """Remove HTML tags and unescape entities."""
    cleanr = re.compile('<.*?>')
    cleantext = re.sub(cleanr, '', raw_html or '')
    return html.unescape(cleantext).strip()

def make_slug(title: str) -> str:
    slug = re.sub(r'[^a-zA-Z0-9]+', '-', title.lower()).strip('-')
    return slug[:120]

class LiveNewsService:
    """Fetches real-life news from accredited RSS wire feeds and syncs them into the database."""

    async def fetch_and_sync_live_news(self, db: Session, max_per_feed: int = 8) -> Dict[str, Any]:
        """Fetch latest live articles from RSS feeds and insert new ones."""
        total_fetched = 0
        newly_inserted = 0

        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
            for feed in LIVE_RSS_FEEDS:
                try:
                    resp = await client.get(
                        feed["url"],
                        headers={"User-Agent": "TruthLens-LiveNewsVerification/1.0"}
                    )
                    if resp.status_code != 200:
                        continue

                    root = ET.fromstring(resp.text)
                    items = root.findall(".//item")
                    
                    for item in items[:max_per_feed]:
                        total_fetched += 1
                        title_el = item.find("title")
                        desc_el = item.find("description")
                        link_el = item.find("link")
                        pub_date_el = item.find("pubDate")

                        if title_el is None or not title_el.text:
                            continue

                        title = clean_html(title_el.text)
                        summary = clean_html(desc_el.text) if desc_el is not None else title
                        link = link_el.text.strip() if link_el is not None and link_el.text else None
                        pub_date = pub_date_el.text.strip() if pub_date_el is not None and pub_date_el.text else datetime.datetime.utcnow().strftime("%a, %d %b %Y")

                        # Reformat pub_date if possible
                        try:
                            # E.g. Fri, 20 Nov 2026 04:35:51 GMT
                            dt = datetime.datetime.strptime(pub_date[:16], "%a, %d %b %Y")
                            date_str = dt.strftime("%b %d, %Y")
                        except Exception:
                            date_str = pub_date[:25]

                        slug = make_slug(title)

                        # Check if already exists by slug or title
                        existing = db.query(NewsArticle).filter(
                            (NewsArticle.slug == slug) | (NewsArticle.title == title)
                        ).first()

                        if not existing:
                            # Generate search keywords/tags from title
                            words = [w.lower() for w in re.findall(r'\b[a-zA-Z0-9_-]+\b', title) if len(w) > 3]
                            
                            import json
                            key_facts = [
                                f"Reported live by {feed['publisher']}.",
                                f"Published date: {date_str}.",
                                summary[:160] + "..." if len(summary) > 160 else summary
                            ]

                            article = NewsArticle(
                                title=title,
                                slug=slug,
                                summary=summary,
                                content=f"{summary} This report was documented and broadcast by {feed['publisher']} via official live wire services.",
                                publisher=feed["publisher"],
                                publisher_tier=feed["publisher_tier"],
                                publisher_score=feed["publisher_score"],
                                source_url=link,
                                category=feed["category"],
                                verdict="Verified Reliable",
                                published_at=date_str,
                                key_facts_json=json.dumps(key_facts),
                                tags_json=json.dumps(words[:15]),
                                debunk_notes=None
                            )
                            db.add(article)
                            newly_inserted += 1
                except Exception as e:
                    print(f"Notice fetching live feed {feed['url']}: {e}")

        if newly_inserted > 0:
            db.commit()

        return {
            "total_fetched": total_fetched,
            "newly_inserted": newly_inserted,
            "timestamp": datetime.datetime.utcnow().isoformat()
        }

    async def search_live_wikipedia(self, query: str) -> Optional[Dict[str, Any]]:
        """Live search Wikipedia API in relevance order and fetch full intro extract."""
        stop = {
            "what", "that", "this", "with", "from", "they", "have", "been", "fake", "news",
            "true", "hoax", "about", "where", "when", "which", "does", "good", "bad", "for",
            "are", "how", "why", "who", "tell", "explain", "check", "verify", "mean", "meaning"
        }
        words = [w for w in re.findall(r'\b[A-Za-z0-9_-]+\b', query) if len(w) > 2 and w.lower() not in stop]
        if not words:
            return None

        search_term = " ".join(words[:5])
        search_url = (
            "https://en.wikipedia.org/w/api.php?action=query&list=search"
            f"&srsearch={urllib.parse.quote(search_term)}&srlimit=3&utf8=&format=json"
        )

        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                resp = await client.get(search_url, headers={"User-Agent": "TruthLens/2.0 (academic research)"})
                if resp.status_code != 200:
                    return None
                search_results = resp.json().get("query", {}).get("search", [])
                if not search_results:
                    return None

                top = search_results[0]
                page_id = top.get("pageid")
                title = top.get("title", "")
                clean_snippet = clean_html(top.get("snippet", ""))

                # Fetch clean intro extract for the top relevance-ranked page
                summary_text = clean_snippet
                page_url = f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"
                if page_id:
                    extract_url = (
                        f"https://en.wikipedia.org/w/api.php?action=query&pageids={page_id}"
                        "&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json"
                    )
                    ext_resp = await client.get(extract_url, headers={"User-Agent": "TruthLens/2.0 (academic research)"})
                    if ext_resp.status_code == 200:
                        page_obj = ext_resp.json().get("query", {}).get("pages", {}).get(str(page_id), {})
                        extract = (page_obj.get("extract") or "").strip()
                        if extract:
                            summary_text = extract[:550] + ("..." if len(extract) > 550 else "")
                        if page_obj.get("fullurl"):
                            page_url = page_obj["fullurl"]

                return {
                    "title": title,
                    "snippet": summary_text,
                    "source_url": page_url,
                    "publisher": "Wikipedia Knowledge Archive"
                }
        except Exception:
            pass
        return None

    async def search_live_bing_news(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Search live real-world news via Bing News RSS for any topic, question, or headline."""
        clean_q = query.strip()
        if len(clean_q) < 3:
            return []

        url = f"https://www.bing.com/news/search?q={urllib.parse.quote(clean_q[:180])}&format=rss"
        results: List[Dict[str, Any]] = []
        try:
            async with httpx.AsyncClient(timeout=6.0, follow_redirects=True) as client:
                resp = await client.get(
                    url,
                    headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}
                )
                if resp.status_code != 200 or "<item>" not in resp.text:
                    return []

                root = ET.fromstring(resp.text)
                for item in root.findall(".//item")[:limit]:
                    title_el = item.find("title")
                    desc_el = item.find("description")
                    link_el = item.find("link")
                    pub_el = item.find("pubDate")

                    # Bing RSS includes <News:Source> or <news:Source>
                    publisher = "Live News Wire"
                    for child in item:
                        if child.tag.lower().endswith("source") and child.text:
                            publisher = child.text.strip()
                            break

                    if title_el is None or not title_el.text:
                        continue

                    title = clean_html(title_el.text)
                    summary = clean_html(desc_el.text) if desc_el is not None else title
                    link = link_el.text.strip() if link_el is not None and link_el.text else None
                    pub_raw = pub_el.text.strip() if pub_el is not None and pub_el.text else ""
                    try:
                        dt = datetime.datetime.strptime(pub_raw[:16], "%a, %d %b %Y")
                        date_str = dt.strftime("%b %d, %Y")
                    except Exception:
                        date_str = pub_raw[:25] or "Recent"

                    results.append({
                        "title": title,
                        "summary": summary[:320] + ("..." if len(summary) > 320 else ""),
                        "publisher": publisher,
                        "source_url": link,
                        "published_at": date_str
                    })
        except Exception:
            pass
        return results

    async def search_duckduckgo_instant(self, query: str) -> Optional[Dict[str, Any]]:
        """Fetch instant factual answers and entity summaries from DuckDuckGo."""
        clean_q = query.strip()
        if len(clean_q) < 2:
            return None

        url = f"https://api.duckduckgo.com/?q={urllib.parse.quote(clean_q[:160])}&format=json&no_html=1&skip_disambig=1"
        try:
            async with httpx.AsyncClient(timeout=4.5) as client:
                resp = await client.get(url, headers={"User-Agent": "TruthLens/2.0"})
                if resp.status_code == 200:
                    data = resp.json()
                    abstract = (data.get("AbstractText") or "").strip()
                    heading = (data.get("Heading") or "").strip()
                    source_url = (data.get("AbstractURL") or "").strip() or None
                    source_name = (data.get("AbstractSource") or "DuckDuckGo Instant Knowledge").strip()
                    if abstract and len(abstract) > 25:
                        return {
                            "title": heading or clean_q,
                            "summary": abstract[:500] + ("..." if len(abstract) > 500 else ""),
                            "source_url": source_url,
                            "publisher": source_name
                        }
        except Exception:
            pass
        return None

    async def find_most_relevant_articles(
        self,
        query: str,
        limit: int = 5
    ) -> Dict[str, Any]:
        """
        Search live news wires, Wikipedia, and DuckDuckGo for any query,
        then rank articles by keyword relevance so the most relevant appear first.
        """
        import asyncio
        clean_q = re.sub(r'\s+', ' ', (query or '').strip())
        if len(clean_q) < 3:
            return {"articles": [], "encyclopedia": None}

        stop = {
            "about", "above", "after", "again", "against", "all", "and", "any", "are", "because",
            "been", "before", "being", "below", "between", "both", "but", "can", "did", "does",
            "doing", "down", "during", "each", "few", "for", "from", "further", "had", "has",
            "have", "having", "her", "here", "hers", "herself", "him", "himself", "his", "how",
            "into", "its", "itself", "just", "more", "most", "nor", "not", "now", "off", "once",
            "only", "other", "our", "ours", "ourselves", "out", "over", "own", "same", "she",
            "should", "some", "such", "than", "that", "the", "their", "theirs", "them",
            "themselves", "then", "there", "these", "they", "this", "those", "through", "too",
            "under", "until", "very", "was", "were", "what", "when", "where", "which", "while",
            "who", "whom", "why", "will", "with", "would", "you", "your", "yours",
            "img", "dsc", "screenshot", "photo", "image", "picture", "jpg", "jpeg", "png", "webp"
        }

        tokens = [
            w for w in re.findall(r'\b[a-zA-Z0-9_-]+\b', clean_q.lower())
            if len(w) > 2 and not w.isdigit() and w not in stop
        ]
        if not tokens:
            return {"articles": [], "encyclopedia": None}

        search_phrase = " ".join(tokens[:8])

        live_list, wiki_info, ddg_info = await asyncio.gather(
            self.search_live_bing_news(search_phrase, limit=10),
            self.search_live_wikipedia(search_phrase),
            self.search_duckduckgo_instant(search_phrase),
            return_exceptions=True
        )

        if isinstance(live_list, Exception) or not isinstance(live_list, list):
            live_list = []
        if isinstance(wiki_info, Exception) or not isinstance(wiki_info, dict):
            wiki_info = None
        if isinstance(ddg_info, Exception) or not isinstance(ddg_info, dict):
            ddg_info = None

        token_set = set(tokens)
        scored_articles = []
        for idx, art in enumerate(live_list):
            title_tokens = set(re.findall(r'\b[a-zA-Z0-9_-]+\b', (art.get("title") or "").lower())) - stop
            sum_tokens = set(re.findall(r'\b[a-zA-Z0-9_-]+\b', (art.get("summary") or "").lower())) - stop
            title_hits = len(token_set.intersection(title_tokens))
            sum_hits = len(token_set.intersection(sum_tokens))
            # Rank strongly by title matches, then summary matches, then original RSS relevance order
            score = (title_hits * 10.0) + (sum_hits * 3.0) - (idx * 0.25)
            scored_articles.append((score, title_hits + sum_hits, art))

        scored_articles.sort(key=lambda x: (x[0], x[1]), reverse=True)
        top_articles = [item[2] for item in scored_articles[:limit]]

        encyclopedia = None
        if ddg_info and ddg_info.get("summary"):
            encyclopedia = {
                "title": ddg_info.get("title", clean_q),
                "summary": ddg_info["summary"],
                "source_url": ddg_info.get("source_url"),
                "publisher": ddg_info.get("publisher", "Instant Knowledge")
            }
        elif wiki_info and wiki_info.get("snippet"):
            encyclopedia = {
                "title": wiki_info.get("title", clean_q),
                "summary": wiki_info["snippet"],
                "source_url": wiki_info.get("source_url"),
                "publisher": wiki_info.get("publisher", "Wikipedia Knowledge Archive")
            }

        return {"articles": top_articles, "encyclopedia": encyclopedia}

live_news_service = LiveNewsService()
