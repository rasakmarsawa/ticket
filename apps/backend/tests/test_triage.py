import os
import unittest
from unittest.mock import patch

from services.triage import triage_ticket, DEFAULT_TRIAGE, _fallback_triage


class TriageTestCase(unittest.TestCase):
    @patch.dict(os.environ, {"LLM_API_KEY": ""}, clear=False)
    def test_billing(self):
        result = triage_ticket("saya mau nanya tagihan invoice yang belum dibayar")
        self.assertEqual(result["category"], "Billing")
        self.assertIn(result["priority"], {"low", "medium", "high", "urgent"})

    @patch.dict(os.environ, {"LLM_API_KEY": ""}, clear=False)
    def test_teknis(self):
        result = triage_ticket("aplikasi error saat login, tidak bisa akses akun")
        self.assertEqual(result["category"], "Teknis")

    @patch.dict(os.environ, {"LLM_API_KEY": ""}, clear=False)
    def test_akun(self):
        result = triage_ticket("saya ingin ganti password akun saya")
        self.assertEqual(result["category"], "Akun")

    @patch.dict(os.environ, {"LLM_API_KEY": ""}, clear=False)
    def test_umum(self):
        result = triage_ticket("tolong informasi tentang layanan anda")
        self.assertEqual(result["category"], "Umum")

    @patch.dict(os.environ, {"LLM_API_KEY": ""}, clear=False)
    def test_output_shape(self):
        result = triage_ticket("apa saja fitur yang tersedia")
        self.assertEqual(set(result.keys()), {"category", "priority", "draft_reply"})
        self.assertIn(result["category"], {"Teknis", "Billing", "Akun", "Umum"})
        self.assertIn(result["priority"], {"low", "medium", "high", "urgent"})

    @patch.dict(os.environ, {"LLM_API_KEY": "dummy-key"}, clear=False)
    def test_llm_invalid_falls_back_to_default(self):
        def bad_adapter(description):
            return {"category": "Invalid", "priority": "urgent", "draft_reply": "x"}

        result = triage_ticket("tagihan", llm_adapter=bad_adapter)
        self.assertEqual(result, DEFAULT_TRIAGE)

    @patch.dict(os.environ, {"LLM_API_KEY": "dummy-key"}, clear=False)
    def test_llm_empty_falls_back_to_default(self):
        def empty_adapter(description):
            return {}

        result = triage_ticket("tagihan", llm_adapter=empty_adapter)
        self.assertEqual(result, DEFAULT_TRIAGE)

    def test_fallback_deterministic(self):
        self.assertEqual(_fallback_triage("error login"), _fallback_triage("error login"))
