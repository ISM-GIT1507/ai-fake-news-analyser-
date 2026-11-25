from __future__ import annotations
import os
import cv2
import numpy as np
from PIL import Image, ImageChops, ImageEnhance
from PIL.ExifTags import TAGS
import imagehash
from typing import Dict, Any, List, Optional, Tuple

class ImageService:
    """Provides metadata inspection, perceptual hashing, ELA, and media manipulation indicator analysis."""

    def analyze_image(self, image_path: str, original_filename: str) -> Dict[str, Any]:
        if not os.path.exists(image_path):
            raise Exception("Image file not found on disk")

        # 1. Open with PIL
        with Image.open(image_path) as img:
            format_name = img.format or "UNKNOWN"
            width, height = img.size
            mode = img.mode
            
            # Extract EXIF metadata
            exif_data = {}
            raw_exif = img.getexif()
            if raw_exif:
                for tag_id, value in raw_exif.items():
                    tag_name = TAGS.get(tag_id, str(tag_id))
                    # Convert bytes to string or skip raw binary blobs
                    if isinstance(value, bytes):
                        try:
                            value = value.decode("utf-8", errors="ignore")[:100]
                        except Exception:
                            continue
                    exif_data[tag_name] = str(value)[:150]

            # Compute Perceptual Hashes
            d_hash = str(imagehash.dhash(img))
            p_hash = str(imagehash.phash(img))
            a_hash = str(imagehash.average_hash(img))

        # 2. Check for AI & Software Signatures in EXIF & Text chunks
        software_field = exif_data.get("Software", "").lower()
        model_field = exif_data.get("Model", "").lower()
        artist_field = exif_data.get("Artist", "").lower()
        
        manipulation_flags: List[Dict[str, str]] = []
        ai_indicators: List[str] = []
        
        ai_keywords = ["midjourney", "stable diffusion", "dall-e", "comfyui", "novelai", "invokeai", "firefly"]
        edit_keywords = ["photoshop", "gimp", "lightroom", "affinity", "canva", "snapseed"]

        for kw in ai_keywords:
            if kw in software_field or kw in model_field or kw in artist_field:
                ai_indicators.append(f"AI generator tag found in metadata ({kw.capitalize()})")
                
        for kw in edit_keywords:
            if kw in software_field:
                manipulation_flags.append({
                    "indicator": f"Digital Image Editor Tag ({kw.capitalize()})",
                    "severity": "Medium",
                    "description": f"Image metadata registers editing in '{kw.capitalize()}' software."
                })

        # 3. Error Level Analysis (ELA) for Compression Inconsistencies
        ela_score, ela_saved_path = self._calculate_ela(image_path)
        if ela_score > 35.0:
            manipulation_flags.append({
                "indicator": "Elevated Compression Inconsistency (ELA)",
                "severity": "High" if ela_score > 55.0 else "Medium",
                "description": f"High localized discrepancy in compression error levels ({ela_score:.1f}%). Possible area insertion, splicing, or selective retouching."
            })
        elif ela_score > 15.0:
            manipulation_flags.append({
                "indicator": "Mild Local Resaving Artifacts",
                "severity": "Low",
                "description": "Minor variations in compression rates consistent with standard re-saving or resizing."
            })

        # 4. Laplacian Variance (Blur / Smoothness check often found in synthetic faces)
        cv_img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        laplacian_var = 0.0
        if cv_img is not None:
            laplacian_var = float(cv2.Laplacian(cv_img, cv2.CV_64F).var())
            if laplacian_var < 80.0 and width > 600:
                manipulation_flags.append({
                    "indicator": "Unusually Low Texture Variance / Over-smoothing",
                    "severity": "Low",
                    "description": "Image exhibits pronounced surface smoothing or heavy digital denoise, frequently present in synthetic render passes."
                })

        # 5. Synthesize Classification
        if ai_indicators:
            classification = "Potentially Misleading"
            confidence_score = 91.0
            explanation = f"Metadata explicitly references generative AI tools ({', '.join(ai_indicators)}). Image is highly likely synthetically generated or heavily processed by AI."
        elif len(manipulation_flags) >= 2 and any(f["severity"] == "High" for f in manipulation_flags):
            classification = "Potentially Misleading"
            confidence_score = 82.0
            explanation = "Multiple forensic indicators detect structural edits: high Error Level Analysis variance and editor signatures indicate localized content manipulation."
        elif len(manipulation_flags) == 0 and len(exif_data) >= 3:
            classification = "Likely Reliable"
            confidence_score = 85.0
            explanation = "Valid optical camera metadata observed with uniform compression levels. No signs of localized digital manipulation or synthetic generative signatures."
        elif len(exif_data) == 0:
            classification = "Unverified"
            confidence_score = 56.0
            explanation = "Metadata is completely stripped (standard on social media platforms like X, WhatsApp, and Reddit). Forensic tests reveal no gross splicing, but source provenance cannot be conclusively authenticated."
        else:
            classification = "Unverified"
            confidence_score = 62.0
            explanation = "Moderate indicators present. Inconclusive evidence of intentional deception, but minor re-encoding artifacts detected."

        return {
            "title": f"Image Analysis: {original_filename}",
            "classification": classification,
            "confidence_score": round(confidence_score, 1),
            "sensationalism_score": 0.0,
            "explanation": explanation,
            "claims": [
                {
                    "claim": f"Image Authenticity - {original_filename}",
                    "assessment": "Disputed" if classification == "Potentially Misleading" else ("Verified" if classification == "Likely Reliable" else "Unverified"),
                    "confidence": confidence_score,
                    "details": f"Dimensions {width}x{height}, ELA Variance {ela_score:.1f}%, Camera: {exif_data.get('Make', 'Unknown')} {exif_data.get('Model', '')}"
                }
            ],
            "evidence_items": [
                {
                    "claim": "Metadata and Compression Forensics",
                    "source_name": "Antigravity Forensic Engine",
                    "source_url": None,
                    "evidence_summary": f"Format: {format_name}, dHash: {d_hash}, pHash: {p_hash}. ELA score: {ela_score:.1f}.",
                    "stance": "supporting" if classification == "Likely Reliable" else ("contradicting" if classification == "Potentially Misleading" else "neutral"),
                    "reliability_tier": "Forensic Signal",
                    "publication_date": exif_data.get("DateTime", "N/A")
                }
            ],
            "metadata": {
                "filename": original_filename,
                "format": format_name,
                "dimensions": f"{width}x{height}",
                "color_mode": mode,
                "d_hash": d_hash,
                "p_hash": p_hash,
                "a_hash": a_hash,
                "exif": exif_data,
                "ela_score": round(ela_score, 1),
                "laplacian_variance": round(laplacian_var, 1),
                "manipulation_flags": manipulation_flags,
                "ai_indicators": ai_indicators,
                "limitations": "Forensic markers (ELA, metadata, variance) provide probabilistic indicators. Stripped metadata does not automatically indicate deception."
            }
        }

    def _calculate_ela(self, image_path: str, quality: int = 90) -> tuple[float, Optional[str]]:
        """Perform Error Level Analysis by resaving at known quality and measuring difference."""
        try:
            original = Image.open(image_path).convert("RGB")
            temp_ela_path = image_path + ".ela_tmp.jpg"
            original.save(temp_ela_path, "JPEG", quality=quality)
            
            resaved = Image.open(temp_ela_path)
            diff = ImageChops.difference(original, resaved)
            
            # Remove temp resaved file
            if os.path.exists(temp_ela_path):
                os.remove(temp_ela_path)
                
            # Enhance difference
            enhancer = ImageEnhance.Brightness(diff)
            enhanced = enhancer.enhance(10.0)
            
            # Calculate mean brightness of difference as score
            stat = np.array(enhanced)
            mean_diff = float(np.mean(stat))
            return mean_diff, None
        except Exception:
            return 0.0, None

image_service = ImageService()
