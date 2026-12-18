import gzip
import json
from pathlib import Path
from tempfile import NamedTemporaryFile

import config
from app.retrieval.vectorstore import (
    entries_fingerprint,
    entry_text,
    get_embeddings_model,
    load_entries,
)


def build_index():
    entries = load_entries()
    vectors = get_embeddings_model().embed_documents([entry_text(entry) for entry in entries])
    if len(vectors) != len(entries):
        raise ValueError("Embedding response did not cover all knowledge-base entries.")

    index = {
        "fingerprint": entries_fingerprint(entries),
        "model": config.EMBEDDING_MODEL_NAME,
        "vectors": vectors,
    }
    target = Path(config.VECTOR_INDEX_PATH)
    with NamedTemporaryFile(dir=target.parent, delete=False) as file:
        temporary = Path(file.name)
    try:
        data = json.dumps(index, allow_nan=False, separators=(",", ":")).encode("utf-8")
        temporary.write_bytes(gzip.compress(data, mtime=0))
        temporary.replace(target)
    finally:
        temporary.unlink(missing_ok=True)

    print(f"Indexed {len(entries)} entries in {target}.")


if __name__ == "__main__":
    build_index()
