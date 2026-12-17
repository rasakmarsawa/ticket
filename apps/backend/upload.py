import os
import shutil
from datetime import datetime, timezone

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
MAX_FILE_SIZE_MB = int(os.getenv("MAX_FILE_SIZE_MB", "5"))
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".pdf"}


def ensure_upload_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


def validate_file(filename: str, content_type: str, size: int) -> None:
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"File type {ext} not allowed. Allowed: {sorted(ALLOWED_EXTENSIONS)}")
    max_bytes = MAX_FILE_SIZE_MB * 1024 * 1024
    if size > max_bytes:
        raise ValueError(f"File too large. Max {MAX_FILE_SIZE_MB} MB")


def save_upload(file_obj, uploaded_by: int) -> dict:
    ensure_upload_dir()
    filename = os.path.basename(file_obj.filename or "upload")
    validate_file(filename, file_obj.content_type or "", file_obj.size or 0)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
    safe_name = f"{timestamp}_{filename}"
    disk_path = os.path.join(UPLOAD_DIR, safe_name)
    with open(disk_path, "wb") as buffer:
        shutil.copyfileobj(file_obj.file, buffer)
    size = os.path.getsize(disk_path)
    url = f"/uploads/{safe_name}"
    return {
        "filename": filename,
        "url": url,
        "content_type": file_obj.content_type,
        "size": size,
        "uploaded_by": uploaded_by,
    }
