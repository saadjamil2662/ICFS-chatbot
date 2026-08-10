import config
import json
import os
import shutil
from langchain_core.documents import Document
from app.retrieval.vectorstore import get_embeddings_model
from langchain_community.vectorstores import FAISS

def build_index():
    print(f"Loading knowledge base from {config.KNOWLEDGE_BASE_PATH}")
    with open(config.KNOWLEDGE_BASE_PATH, 'r', encoding='utf-8') as f:
        data = json.load(f)
        
    entries = data.get('entries', [])
    print(f"Found {len(entries)} entries to index.")
    
    documents = []
    for entry in entries:
        # Embed question + answer concatenated
        text_to_embed = f"Question: {entry.get('question', '')}\nAnswer: {entry.get('answer', '')}"
        
        metadata = {
            "id": entry.get("id"),
            "category": entry.get("category"),
            "source_document": entry.get("source_document"),
            "question": entry.get("question")
            # We don't need to put 'answer' in metadata if we don't want to, 
            # but it's useful to have it. Alternatively, it's just in page_content.
        }
        
        # Add flags to metadata if present so we can use them later
        if "verified" in entry:
            metadata["verified"] = str(entry["verified"])
        if "needs_field_verification" in entry:
            metadata["needs_field_verification"] = str(entry["needs_field_verification"])
        if "needs_periodic_recheck" in entry:
            metadata["needs_periodic_recheck"] = str(entry["needs_periodic_recheck"])
            
        doc = Document(page_content=text_to_embed, metadata=metadata)
        documents.append(doc)
        
    if os.path.exists(config.FAISS_DB_DIR):
        print(f"Removing existing FAISS DB at {config.FAISS_DB_DIR}")
        shutil.rmtree(config.FAISS_DB_DIR)
        
    print(f"Initializing FAISS DB and generating embeddings using {config.EMBEDDING_MODEL_NAME}...")
    vectorstore = FAISS.from_documents(
        documents,
        get_embeddings_model()
    )
    vectorstore.save_local(config.FAISS_DB_DIR)
    
    print("Done building index!")

if __name__ == "__main__":
    build_index()
