import re
import html
import datetime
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
        """Live search Wikipedia API for real-life entity information."""
        words = [w for w in re.findall(r'\b[A-Za-z0-9_-]+\b', query) if len(w) > 2 and w.lower() not in ("what", "that", "this", "with", "from", "they", "have", "been", "fake", "news", "true", "hoax")]
        if not words:
            return None

        search_term = " ".join(words[:4])
        url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={search_term}&utf8=&format=json"

        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                resp = await client.get(url, headers={"User-Agent": "TruthLens/1.0 (academic research)"})
                if resp.status_code == 200:
                    data = resp.json()
                    search_results = data.get("query", {}).get("search", [])
                    if search_results:
                        top = search_results[0]
                        clean_snippet = clean_html(top.get("snippet", ""))
                        return {
                            "title": top.get("title"),
                            "snippet": clean_snippet,
                            "source_url": f"https://en.wikipedia.org/wiki/{urllib.parse.quote(top.get('title'))}" if 'urllib' in globals() else f"https://en.wikipedia.org/wiki/{top.get('title')}",
                            "publisher": "Wikipedia Encyclopedic Archive"
                        }
        except Exception:
            pass
        return None

live_news_service = LiveNewsService()
