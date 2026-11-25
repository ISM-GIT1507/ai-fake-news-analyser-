import httpx
import re
from typing import List, Dict, Any, Optional

# Verified authoritative reference knowledge-base for real-world claims
CURATED_FACT_DATABASE = [
    {
        "keywords": ["5g", "covid", "coronavirus", "radiation", "virus"],
        "claim": "5G mobile networks cause or spread the COVID-19 virus.",
        "verdict": "Potentially Misleading",
        "stance": "contradicting",
        "sources": [
            {
                "source_name": "World Health Organization (WHO)",
                "source_url": "https://www.who.int/emergencies/diseases/novel-coronavirus-2019/advice-for-public/myth-busters",
                "evidence_summary": "Viruses cannot travel on radio waves or mobile networks. COVID-19 spreads through respiratory droplets when an infected person coughs, sneezes, or speaks.",
                "stance": "contradicting",
                "reliability_tier": "Official Institutional / WHO",
                "publication_date": "2020-04-15"
            },
            {
                "source_name": "Reuters Fact Check",
                "source_url": "https://www.reuters.com/article/uk-factcheck-coronavirus-5g-idUSKBN21P1ER",
                "evidence_summary": "No scientific evidence links 5G cellular frequency bands to viral propagation or immune suppression.",
                "stance": "contradicting",
                "reliability_tier": "Major Fact-Checker",
                "publication_date": "2020-04-08"
            }
        ]
    },
    {
        "keywords": ["earth", "flat", "ice wall", "antarctica edge", "nasa fake"],
        "claim": "The Earth is flat and surrounded by a giant Antarctic ice wall.",
        "verdict": "Potentially Misleading",
        "stance": "contradicting",
        "sources": [
            {
                "source_name": "NASA Earth Observatory",
                "source_url": "https://earthobservatory.nasa.gov/",
                "evidence_summary": "Thousands of satellite images, orbital mechanics, planetary observations, and geodesic surveys conclusively demonstrate the Earth is an oblate spheroid.",
                "stance": "contradicting",
                "reliability_tier": "Government Agency / NASA",
                "publication_date": "2021-01-10"
            },
            {
                "source_name": "National Oceanic and Atmospheric Administration (NOAA)",
                "source_url": "https://www.noaa.gov/",
                "evidence_summary": "Global maritime navigation, GPS constellation mathematics, and tidal physics rely completely on a spherical Earth model.",
                "stance": "contradicting",
                "reliability_tier": "Government Agency",
                "publication_date": "2019-11-20"
            }
        ]
    },
    {
        "keywords": ["moon", "landing", "apollo", "staged", "kubrick"],
        "claim": "The Apollo 11 moon landing was staged on a Hollywood film set.",
        "verdict": "Potentially Misleading",
        "stance": "contradicting",
        "sources": [
            {
                "source_name": "Smithsonian National Air and Space Museum",
                "source_url": "https://airandspace.si.edu/explore-and-learn/topics/apollo/apollo-11.cfm",
                "evidence_summary": "Physical moon rock samples (382 kg), laser retroreflector arrays left on lunar soil (still measured by independent observatories globally), and tracking by Soviet radar verify the landing.",
                "stance": "contradicting",
                "reliability_tier": "Official Museum & Research Archive",
                "publication_date": "2019-07-20"
            },
            {
                "source_name": "Associated Press (AP) Fact Check",
                "source_url": "https://apnews.com/article/fact-check-apollo-moon-landing-1969",
                "evidence_summary": "Claims that filmmaker Stanley Kubrick admitted to faking the footage were derived from a debunked mockumentary and fabricated transcripts.",
                "stance": "contradicting",
                "reliability_tier": "Reputable News Organization",
                "publication_date": "2022-08-12"
            }
        ]
    },
    {
        "keywords": ["climate", "change", "global warming", "hoax", "co2"],
        "claim": "Global warming and human-induced climate change are scientifically unproven hoaxes.",
        "verdict": "Potentially Misleading",
        "stance": "contradicting",
        "sources": [
            {
                "source_name": "Intergovernmental Panel on Climate Change (IPCC)",
                "source_url": "https://www.ipcc.ch/report/ar6/wg1/",
                "evidence_summary": "Over 99% of peer-reviewed climate science consensus confirms that anthropogenic greenhouse gas emissions are unequivocally driving planetary warming.",
                "stance": "contradicting",
                "reliability_tier": "Scientific Consensus / UN",
                "publication_date": "2021-08-09"
            },
            {
                "source_name": "American Association for the Advancement of Science (AAAS)",
                "source_url": "https://www.aaas.org/",
                "evidence_summary": "Empirical ice core data, sea surface temperatures, and atmospheric CO2 measurements confirm unprecedented warming acceleration.",
                "stance": "contradicting",
                "reliability_tier": "Scientific Publications",
                "publication_date": "2022-02-14"
            }
        ]
    },
    {
        "keywords": ["vaccine", "microchip", "bill gates", "tracking"],
        "claim": "Vaccines contain microchips designed for biometric population tracking.",
        "verdict": "Potentially Misleading",
        "stance": "contradicting",
        "sources": [
            {
                "source_name": "PolitiFact",
                "source_url": "https://www.politifact.com/factchecks/2020/may/05/facebook-posts/no-bill-gates-not-planning-use-microchip-vaccines-/",
                "evidence_summary": "Vaccine formulations consist of mRNA, lipids, salts, and sugars; no electronic components, RFID tags, or microchips exist in any authorized pharmaceutical vial.",
                "stance": "contradicting",
                "reliability_tier": "Major Fact-Checker",
                "publication_date": "2020-05-05"
            },
            {
                "source_name": "BBC Reality Check",
                "source_url": "https://www.bbc.com/news/52847648",
                "evidence_summary": "Electronic tracking technology requires power sources and antennas far larger than standard hypodermic needles can administer.",
                "stance": "contradicting",
                "reliability_tier": "Reputable News Organization",
                "publication_date": "2020-05-30"
            }
        ]
    }
]

class FactCheckService:
    """Evidence retrieval and claim verification against authoritative databases and external search."""

    async def verify_claim(self, claim_text: str, context: Optional[str] = None) -> Dict[str, Any]:
        """
        Extract claim intent, search authoritative fact repositories and Wikipedia API,
        and generate evidence comparison.
        """
        claim_clean = claim_text.strip()
        lower_claim = claim_clean.lower()
        
        # 1. Match against verified fact repository
        matched_fact = None
        for fact in CURATED_FACT_DATABASE:
            matched_keywords = sum(1 for kw in fact["keywords"] if kw in lower_claim)
            if matched_keywords >= 2:
                matched_fact = fact
                break
                
        if matched_fact:
            return {
                "claim": claim_clean,
                "classification": matched_fact["verdict"],
                "confidence_score": 96.0,
                "stance": matched_fact["stance"],
                "explanation": f"Authoritative records directly address this claim. Institutional evidence contradicts the assertion based on empirical data and peer-reviewed consensus.",
                "sources": matched_fact["sources"],
                "evidence_count": len(matched_fact["sources"]),
                "is_conclusive": True
            }
            
        # 2. Try live Wikipedia REST API for neutral encyclopedic evidence
        wiki_evidence = await self._search_wikipedia(claim_clean)
        if wiki_evidence:
            return {
                "claim": claim_clean,
                "classification": "Unverified",
                "confidence_score": 68.0,
                "stance": "neutral",
                "explanation": f"Found relevant encyclopedic background from Wikipedia. While background information was retrieved, formal third-party fact-checking verification is required to establish definitive truth or falsehood.",
                "sources": [wiki_evidence],
                "evidence_count": 1,
                "is_conclusive": False
            }

        # 3. Default when no verifiable source is matched
        return {
            "claim": claim_clean,
            "classification": "Insufficient Evidence",
            "confidence_score": 35.0,
            "stance": "neutral",
            "explanation": "No authoritative fact-checking record or peer-reviewed evidence was matched for this specific statement. The system does not classify this claim as fake, as lack of indexation does not constitute falsehood. Independent primary source verification is strongly recommended.",
            "sources": [],
            "evidence_count": 0,
            "is_conclusive": False
        }

    async def _search_wikipedia(self, query: str) -> Optional[Dict[str, Any]]:
        """Search Wikipedia API for context on key entities."""
        # Extract main nouns/entities (remove stop words)
        words = [w for w in re.findall(r'\b[A-Za-z0-9_-]+\b', query) if len(w) > 3 and w.lower() not in ("what", "that", "this", "with", "from", "they", "have", "been")]
        if not words:
            return None
            
        search_term = " ".join(words[:4])
        url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{search_term}"
        
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.get(url, headers={"User-Agent": "AIFakeNewsAnalyzer/1.0 (academic/verification research)"})
                if resp.status_code == 200:
                    data = resp.json()
                    if "extract" in data and len(data["extract"]) > 30:
                        return {
                            "source_name": "Wikipedia - The Free Encyclopedia",
                            "source_url": data.get("content_urls", {}).get("desktop", {}).get("page", f"https://en.wikipedia.org/wiki/{search_term}"),
                            "evidence_summary": data["extract"][:300] + "...",
                            "stance": "neutral",
                            "reliability_tier": "General Encyclopedia",
                            "publication_date": data.get("timestamp", "Current Reference")
                        }
        except Exception:
            pass
        return None

fact_check_service = FactCheckService()
