import os
from typing import Any

DEFAULT_TRIAGE = {
    "category": "Umum",
    "priority": "medium",
    "draft_reply": "Terima kasih atas laporannya. Tim kami akan segera menindaklanjuti.",
}

KEYWORDS = {
    "Billing": ["tagihan", "pembayaran", "invoice", "biaya", "refund", "cicilan", "bayar"],
    "Teknis": ["error", "bug", "rusak", "mati", "tidak bisa", "crash", "login", "akses", "lambat"],
    "Akun": ["akun", "profil", "password", "ganti nama", "daftar", "registrasi", "verifikasi"],
}

VALID_CATEGORY = {"Teknis", "Billing", "Akun", "Umum"}
VALID_PRIORITY = {"low", "medium", "high", "urgent"}


def _fallback_triage(description: str) -> dict:
    text = (description or "").lower()
    scores = {cat: 0 for cat in KEYWORDS}
    for cat, words in KEYWORDS.items():
        for word in words:
            if word in text:
                scores[cat] += 1
    category = max(scores, key=scores.get) if any(scores.values()) else "Umum"
    priority = "high" if scores.get(category, 0) >= 2 else "medium"
    draft_reply = f"Kami menerima tiket Anda dengan kategori {category}. Mohon tunggu balasan tim kami."
    return {"category": category, "priority": priority, "draft_reply": draft_reply}


def _is_valid(result: dict) -> bool:
    if not isinstance(result, dict):
        return False
    if result.get("category") not in VALID_CATEGORY:
        return False
    if result.get("priority") not in VALID_PRIORITY:
        return False
    return bool(result.get("draft_reply"))


def triage_ticket(description: str, llm_adapter: Any = None) -> dict:
    llm_api_key = os.getenv("LLM_API_KEY")
    if llm_api_key and llm_adapter is not None:
        try:
            result = llm_adapter(description)
            if _is_valid(result):
                return result
        except Exception:
            pass
        return DEFAULT_TRIAGE
    return _fallback_triage(description)
