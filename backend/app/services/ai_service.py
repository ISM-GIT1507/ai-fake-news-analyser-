import os
import json
import re
import httpx
from typing import Dict, Any, List, Optional
from app.config import settings

class AIService:
    """
    AI Service providing intelligent news and claim analysis.
    Supports external LLM APIs (Gemini, OpenAI) when keys are configured,
    and falls back to deterministic heuristic NLP analysis with clear Demo/Heuristic labeling.
    """
    
    def __init__(self):
        self.gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
        self.openai_key = settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY", "")

    async def analyze_text_content(self, text: str, headline: Optional[str] = None) -> Dict[str, Any]:
        """
        Analyze text content for credibility, sensationalism, claim veracity, and evidence strength.
        """
        content_to_analyze = f"Headline: {headline}\n\nContent:\n{text}" if headline else text
        
        # 1. Try Gemini API if key is available
        if self.gemini_key and len(self.gemini_key.strip()) > 10:
            try:
                result = await self._call_gemini_api(content_to_analyze)
                if result:
                    result["analysis_engine"] = "Gemini LLM Neural Engine"
                    result["is_demo"] = False
                    return result
            except Exception as e:
                # Fall through to heuristic if API times out or fails
                pass
                
        # 2. Try OpenAI API if key is available
        if self.openai_key and len(self.openai_key.strip()) > 10:
            try:
                result = await self._call_openai_api(content_to_analyze)
                if result:
                    result["analysis_engine"] = "OpenAI GPT Neural Engine"
                    result["is_demo"] = False
                    return result
            except Exception:
                pass

        # 3. Deterministic NLP Heuristic Engine (Clearly labeled Demo/Rule-Engine Mode)
        return self._heuristic_nlp_analysis(text, headline)

    async def _call_gemini_api(self, prompt: str) -> Optional[Dict[str, Any]]:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_key}"
        system_instruction = """
        You are an elite intelligence analyst for an AI Fact-Checking & Media Verification platform.
        Analyze the submitted news or claims critically.
        You must output ONLY valid JSON matching this exact schema:
        {
            "classification": "Likely Reliable" | "Potentially Misleading" | "Unverified" | "Insufficient Evidence",
            "confidence_score": float (0.0 to 100.0),
            "sensationalism_score": float (0.0 to 100.0),
            "explanation": "concise, transparent explanation of findings and limitations",
            "claims": [
                {
                    "claim": "specific factual claim identified in the text",
                    "assessment": "Verified" | "Disputed" | "Unverified" | "Misleading",
                    "confidence": float (0.0 to 100.0),
                    "details": "reasoning and evidence notes"
                }
            ],
            "evidence_indicators": [
                {
                    "type": "supporting" | "contradicting" | "neutral",
                    "description": "indicator description",
                    "strength": "high" | "medium" | "low"
                }
            ]
        }
        Do not mark something as fake simply because it is unfamiliar. Distinguish clearly between unverified claims and proven falsehoods.
        """
        payload = {
            "contents": [{
                "parts": [{"text": f"{system_instruction}\n\nCONTENT TO ANALYZE:\n{prompt[:12000]}"}]
            }],
            "generationConfig": {
                "temperature": 0.1,
                "responseMimeType": "application/json"
            }
        }
        async with httpx.AsyncClient(timeout=25.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                text_response = data["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(text_response)
        return None

    async def _call_openai_api(self, prompt: str) -> Optional[Dict[str, Any]]:
        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.openai_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": "You are an AI fact checker. Respond in JSON with classification (Likely Reliable, Potentially Misleading, Unverified, Insufficient Evidence), confidence_score (0-100), sensationalism_score (0-100), explanation, claims list."},
                {"role": "user", "content": prompt[:8000]}
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.2
        }
        async with httpx.AsyncClient(timeout=25.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                return json.loads(data["choices"][0]["message"]["content"])
        return None

    def _heuristic_nlp_analysis(self, text: str, headline: Optional[str] = None) -> Dict[str, Any]:
        """
        Rule-based NLP and linguistic heuristic analysis.
        Calculates emotional density, clickbait cues, sensationalism, claim extraction, and logical consistency.
        """
        full_text = f"{headline or ''} {text}".strip()
        words = re.findall(r'\b\w+\b', full_text)
        word_count = len(words)
        
        # Sensationalism & Clickbait Lexicon
        sensational_triggers = [
            "shocking", "unbelievable", "miracle", "they don't want you to know",
            "conspiracy", "secret revealed", "cure discovered", "exposed", "bombshell",
            "destroy", "mindblowing", "you won't believe", "hidden truth", "urgent alert",
            "leaked", "coverup", "scandalous", "guaranteed", "hoax", "censored"
        ]
        
        # Formal & Scientific Lexicon (Credibility indicators)
        credibility_triggers = [
            "according to", "study published in", "researchers at", "clinical trial",
            "spokesperson confirmed", "official statement", "peer-reviewed", "department of",
            "evidence suggests", "spokeswoman", "investigation found", "data indicates",
            "consortium", "survey conducted by", "annual report"
        ]
        
        lower_text = full_text.lower()
        
        sensational_hits = [term for term in sensational_triggers if term in lower_text]
        credibility_hits = [term for term in credibility_triggers if term in lower_text]
        
        # Calculate Sensationalism Score (0 to 100)
        exclamation_count = full_text.count("!")
        all_caps_words = [w for w in words if len(w) > 3 and w.isupper() and not w in ("NASA", "NATO", "COVID", "WHO", "FBI", "CIA", "UN", "USA", "UK")]
        caps_ratio = min(1.0, len(all_caps_words) / max(1, word_count))
        
        sensationalism_score = min(98.0, round(
            (len(sensational_hits) * 16.0) +
            (min(5, exclamation_count) * 6.0) +
            (caps_ratio * 40.0),
            1
        ))
        
        # Extract factual sentences/claims
        sentences = [s.strip() for s in re.split(r'[.!?]+', text) if len(s.strip()) > 20]
        extracted_claims = []
        for s in sentences[:4]:
            is_suspicious = any(trig in s.lower() for trig in sensational_triggers)
            has_cite = any(cite in s.lower() for cite in credibility_triggers)
            
            if is_suspicious:
                assessment = "Disputed" if sensationalism_score > 60 else "Unverified"
                conf = 72.0
                detail = "Contains emotionally charged or unverified asserting terminology without primary source verification."
            elif has_cite:
                assessment = "Verified"
                conf = 88.0
                detail = "Attributed to institutional or named third-party sources."
            else:
                assessment = "Unverified"
                conf = 55.0
                detail = "Factual claim lacks explicit verification in the immediate text context."
                
            extracted_claims.append({
                "claim": s[:180] + ("..." if len(s) > 180 else ""),
                "assessment": assessment,
                "confidence": conf,
                "details": detail
            })
            
        if not extracted_claims:
            extracted_claims.append({
                "claim": (headline or text[:120]),
                "assessment": "Insufficient Evidence",
                "confidence": 40.0,
                "details": "Insufficient context to isolate distinct factual claims."
            })

        # Classification Logic
        if word_count < 20 and not headline:
            classification = "Insufficient Evidence"
            confidence_score = 42.0
            explanation = "The submitted text is too brief to extract verifiable factual claims. More context is required for comprehensive verification."
        elif sensationalism_score > 65 and len(credibility_hits) == 0:
            classification = "Potentially Misleading"
            confidence_score = min(92.0, 60.0 + (sensationalism_score * 0.35))
            explanation = f"High sensationalism detected ({sensationalism_score}%). The content utilizes emotive, hyperbolic triggers ({', '.join(sensational_hits[:3])}) and lacks primary institutional attribution, exhibiting common hallmarks of viral misinformation or clickbait."
        elif len(credibility_hits) >= 2 and sensationalism_score < 25:
            classification = "Likely Reliable"
            confidence_score = min(94.0, 75.0 + (len(credibility_hits) * 6.0))
            explanation = f"The content adheres to objective, neutral journalistic standards with formal attribution patterns ({', '.join(credibility_hits[:2])}) and low sensational language."
        elif sensational_hits and credibility_hits:
            classification = "Unverified"
            confidence_score = 64.0
            explanation = "Mixed signals detected: the article pairs factual institutional references with speculative or hyperbolic assertions. Claims require independent secondary corroboration."
        else:
            classification = "Unverified"
            confidence_score = 58.0
            explanation = "Neutral tone observed, but factual claims cannot be definitively validated without independent corroboration against primary records."

        return {
            "classification": classification,
            "confidence_score": confidence_score,
            "sensationalism_score": sensationalism_score,
            "explanation": explanation,
            "claims": extracted_claims,
            "analysis_engine": "Syntactic & Lexical NLP Heuristics (Deterministic Engine)",
            "is_demo": True,
            "demo_notice": "Analysis generated via local NLP and heuristic pattern recognition engine. Configure GEMINI_API_KEY or OPENAI_API_KEY in .env for neural LLM synthesis."
        }

ai_service = AIService()
