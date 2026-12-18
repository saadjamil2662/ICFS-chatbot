import unittest
from unittest.mock import Mock, patch

from app.retrieval import vectorstore


class RetrievalTests(unittest.TestCase):
    def test_existing_reference_vector_finds_its_own_entry(self):
        entries, vectors = vectorstore.load_index()
        self.assertEqual(len(entries), 64)
        self.assertEqual(len(vectors[0]), 3072)

        model = Mock()
        model.embed_query.return_value = vectors[0]
        with patch.object(vectorstore, "get_embeddings_model", return_value=model):
            result = vectorstore.retrieve_documents(entries[0]["question"], k=1)

        self.assertEqual(result[0].metadata["id"], entries[0]["id"])
        self.assertTrue(result[0].metadata["source_document"])


if __name__ == "__main__":
    unittest.main()
