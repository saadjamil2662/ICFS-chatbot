import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from langchain_core.documents import Document

from app.api import main
from app.graph import workflow


class ChatTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)

    def test_health_and_greeting_do_not_need_gemini(self):
        self.assertEqual(self.client.get("/api/health").json(), {"status": "ok"})
        response = self.client.post("/api/chat", json={"message": "hello!"})
        self.assertEqual(response.status_code, 200)
        self.assertIn("How can I help", response.json()["answer"])
        self.assertEqual(response.json()["sources"], [])

    def test_irrelevant_documents_fall_back_without_generation(self):
        candidate = Document(page_content="Unrelated reference")
        with (
            patch.object(workflow, "retrieve", return_value={"retrieved_docs": [candidate]}),
            patch.object(workflow, "grade_docs", return_value={"retrieved_docs": []}),
            patch.object(workflow, "generate") as generate,
            patch.object(main, "workflow_app", workflow.create_workflow()),
        ):
            response = self.client.post("/api/chat", json={"message": "How do I claim a prize?"})
        self.assertEqual(response.status_code, 200)
        self.assertIn("verified information", response.json()["answer"])
        self.assertEqual(response.json()["sources"], [])
        generate.assert_not_called()

    def test_answer_preserves_source_and_verification_flag(self):
        candidate = Document(
            page_content="Example procedures",
            metadata={"id": "test-1", "source_document": "Procedure guide", "verified": "partial"},
        )
        with (
            patch.object(workflow, "retrieve", return_value={"retrieved_docs": [candidate]}),
            patch.object(workflow, "grade_docs", return_value={"retrieved_docs": [candidate]}),
            patch.object(workflow, "generate", return_value={"generation": "Example answer"}),
            patch.object(main, "workflow_app", workflow.create_workflow()),
        ):
            response = self.client.post("/api/chat", json={"message": "What is the procedure?"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            "answer": "Example answer",
            "sources": ["Procedure guide"],
            "unverified_flag": True,
        })

    def test_invalid_input_and_provider_failure(self):
        blank = self.client.post("/api/chat", json={"message": " "})
        self.assertEqual(blank.status_code, 422)

        with (
            patch.object(main.workflow_app, "invoke", side_effect=RuntimeError("private details")),
            self.assertLogs(main.logger, level="ERROR") as logs,
        ):
            response = self.client.post("/api/chat", json={"message": "private question"})
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"detail": "The assistant is temporarily unavailable."})
        self.assertNotIn("private", "\n".join(logs.output))


if __name__ == "__main__":
    unittest.main()
