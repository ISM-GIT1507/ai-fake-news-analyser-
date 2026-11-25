from __future__ import annotations
import os
import ipaddress
import socket
import uuid
from urllib.parse import urlparse
from fastapi import HTTPException, UploadFile, status
from app.config import settings

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_VIDEO_EXTENSIONS = {".mp4", ".mov", ".webm", ".m4v", ".mkv"}

ALLOWED_IMAGE_MIMES = {
    "image/jpeg", "image/png", "image/webp"
}

ALLOWED_VIDEO_MIMES = {
    "video/mp4", "video/quicktime", "video/webm", "video/x-matroska", "video/x-m4v"
}

def validate_url_safe(url: str) -> str:
    """Validate URL for safety, ensuring http/https and protecting against SSRF attacks."""
    if not url or len(url) > 2048:
        raise HTTPException(status_code=400, detail="Invalid URL length")
        
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise HTTPException(status_code=400, detail="URL must use http or https protocol")
        
    hostname = parsed.hostname
    if not hostname:
        raise HTTPException(status_code=400, detail="Invalid URL hostname")
        
    # Block localhost, loopback, private ranges
    if hostname.lower() in ("localhost", "127.0.0.1", "0.0.0.0", "::1"):
        raise HTTPException(status_code=400, detail="Localhost or loopback URLs are restricted for security")
        
    try:
        # Resolve IP to verify it's not a private/reserved network (SSRF protection)
        ip_addresses = socket.getaddrinfo(hostname, None)
        for family, _, _, _, sockaddr in ip_addresses:
            ip_str = sockaddr[0]
            ip_obj = ipaddress.ip_address(ip_str)
            if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Access to internal, private, or local network addresses is restricted."
                )
    except socket.gaierror:
        # If hostname does not resolve
        raise HTTPException(status_code=400, detail=f"Cannot resolve domain: {hostname}")
        
    return url

def validate_and_save_upload(file: UploadFile, is_video: bool = False) -> tuple[str, str]:
    """
    Validate uploaded file format and size, save to secure uploads directory.
    Returns (saved_filepath, sanitized_original_filename).
    """
    original_filename = file.filename or "uploaded_media"
    ext = os.path.splitext(original_filename)[1].lower()
    
    allowed_exts = ALLOWED_VIDEO_EXTENSIONS if is_video else ALLOWED_IMAGE_EXTENSIONS
    allowed_mimes = ALLOWED_VIDEO_MIMES if is_video else ALLOWED_IMAGE_MIMES
    max_mb = settings.MAX_VIDEO_SIZE_MB if is_video else settings.MAX_IMAGE_SIZE_MB
    
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed: {', '.join(allowed_exts)}"
        )
        
    # Check mime type if provided
    if file.content_type and file.content_type.lower() not in allowed_mimes and file.content_type != "application/octet-stream":
        raise HTTPException(
            status_code=400,
            detail=f"Invalid MIME type '{file.content_type}' for media upload."
        )

    # Generate secure random filename to prevent path traversal
    safe_name = f"{uuid.uuid4().hex}{ext}"
    subfolder = "videos" if is_video else "images"
    dest_path = os.path.join(settings.UPLOAD_DIR, subfolder, safe_name)
    
    # Save file and verify file size limit
    size_bytes = 0
    max_bytes = max_mb * 1024 * 1024
    
    try:
        with open(dest_path, "wb") as buffer:
            while chunk := file.file.read(1024 * 64): # 64KB chunks
                size_bytes += len(chunk)
                if size_bytes > max_bytes:
                    buffer.close()
                    if os.path.exists(dest_path):
                        os.remove(dest_path)
                    raise HTTPException(
                        status_code=413,
                        detail=f"File exceeds maximum allowed size of {max_mb} MB."
                    )
                buffer.write(chunk)
    except HTTPException:
        raise
    except Exception as e:
        if os.path.exists(dest_path):
            os.remove(dest_path)
        raise HTTPException(status_code=500, detail=f"Failed to save upload: {str(e)}")
        
    return dest_path, original_filename
