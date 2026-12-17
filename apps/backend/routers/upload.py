from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from auth import get_current_user
from database import get_connection
from schemas import FileOut
import upload as upload_mod

router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("", response_model=FileOut)
def upload_file(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    try:
        data = upload_mod.save_upload(file, current_user["id"])
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO files (filename, url, content_type, size, uploaded_by) VALUES (?, ?, ?, ?, ?)",
            (data["filename"], data["url"], data["content_type"], data["size"], data["uploaded_by"]),
        )
        conn.commit()
        file_id = cur.lastrowid
    finally:
        conn.close()
    return {"file_id": file_id, "url": data["url"]}
