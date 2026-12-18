import unittest
from unittest.mock import Mock, patch

from fastapi.testclient import TestClient
from langchain_core.documents import Document
from langchain_core.messages import AIMessage

from app.api import main
from app.graph import nodes, workflow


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

    def test_urdu_followup_uses_original_question_and_keeps_sources(self):
        question = "How do I encash a National Prize Bond?"
        candidate = Document(
            page_content="Example reference procedure",
            metadata={"id": "bond-reference", "source_document": "Prize Bond Reference"},
        )
        model = Mock()
        model.with_structured_output.return_value.invoke.return_value = nodes.Grade(relevant_documents=[1])
        model.invoke.return_value = AIMessage(content="پرائز بانڈ کے بارے میں رہنمائی۔")

        with (
            patch.object(nodes, "retrieve_documents", return_value=[candidate]) as retrieve,
            patch.object(nodes, "ChatGoogleGenerativeAI", return_value=model),
        ):
            response = self.client.post("/api/chat", json={
                "message": "tell in urdu",
                "history": [
                    {"role": "user", "content": question},
                    {"role": "assistant", "content": "Previous assistant answer"},
                ],
            })

        retrieve.assert_called_once_with(question)
        model.invoke.assert_called_once()
        system, user = model.invoke.call_args.args[0]
        self.assertIn("Write the entire answer in Urdu. Use Urdu script.", system.content)
        self.assertNotIn("Previous assistant answer", system.content)
        self.assertEqual(user.content, question)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            "answer": "پرائز بانڈ کے بارے میں رہنمائی۔",
            "sources": ["Prize Bond Reference"],
            "unverified_flag": False,
        })

    def test_consecutive_language_requests_reuse_last_substantive_question(self):
        question = "How do I encash a National Prize Bond?"
        with patch.object(nodes, "retrieve_documents", return_value=[]) as retrieve:
            result = nodes.retrieve({
                "question": "Roman Urdu, please",
                "history": [
                    {"role": "user", "content": question},
                    {"role": "assistant", "content": "Earlier English response"},
                    {"role": "user", "content": "اردو میں بتائیں"},
                    {"role": "assistant", "content": "Earlier Urdu response"},
                ],
            })
        retrieve.assert_called_once_with(question)
        self.assertEqual(result["answer_language"], "Roman Urdu")

    def test_grades_references_in_one_request_in_retrieval_order(self):
        documents = [Document(page_content=text) for text in ("first", "unrelated", "third")]
        model = Mock()
        grader = model.with_structured_output.return_value
        grader.invoke.return_value = nodes.Grade(relevant_documents=[3, 1, 3, 9])
        with patch.object(nodes, "ChatGoogleGenerativeAI", return_value=model):
            result = nodes.grade_docs({"question": "Which entries are relevant?", "retrieved_docs": documents})

        grader.invoke.assert_called_once()
        self.assertEqual(result["retrieved_docs"], [documents[0], documents[2]])

    def test_language_request_without_history_asks_for_a_question(self):
        with patch.object(nodes, "retrieve_documents") as retrieve:
            response = self.client.post("/api/chat", json={"message": "tell in urdu"})
        retrieve.assert_not_called()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["answer"], "آپ پرائز بانڈ کے بارے میں کیا جاننا چاہتے ہیں؟")
        self.assertEqual(response.json()["sources"], [])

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
