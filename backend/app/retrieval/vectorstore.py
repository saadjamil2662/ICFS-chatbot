import gzip
import hashlib
import json
from functools import lru_cache
from heapq import nsmallest
from math import dist
from pathlib import Path

from langchain_core.documents import Document
from langchain_google_genai import GoogleGenerativeAIEmbeddings

import config


def get_embeddings_model():
    return GoogleGenerativeAIEmbeddings(
        model=config.EMBEDDING_MODEL_NAME, google_api_key=config.GEMINI_API_KEY
    )


def load_entries():
    return json.loads(Path(config.KNOWLEDGE_BASE_PATH).read_text(encoding="utf-8"))["entries"]


def entries_fingerprint(entries):
    canonical = json.dumps(entries, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def entry_text(entry):
    return f"Question: {entry['question']}\nAnswer: {entry['answer']}"


@lru_cache(maxsize=1)
def load_index():
    entries = load_entries()
    with gzip.open(config.VECTOR_INDEX_PATH, "rt", encoding="utf-8") as file:
        index = json.load(file)

    vectors = index["vectors"]
    if (
        not vectors
        or len(vectors) != len(entries)
        or index["fingerprint"] != entries_fingerprint(entries)
        or index["model"] != config.EMBEDDING_MODEL_NAME
    ):
        raise ValueError("The bundled index is out of date. Run backend/build_index.py.")
    return entries, vectors


def retrieve_documents(query, k=config.RETRIEVAL_TOP_K):
    entries, vectors = load_index()
    query_vector = get_embeddings_model().embed_query(query)
    nearest = nsmallest(k, zip(entries, vectors), key=lambda row: dist(row[1], query_vector))
    return [
        Document(page_content=entry_text(entry), metadata=entry)
        for entry, _ in nearest
    ]
