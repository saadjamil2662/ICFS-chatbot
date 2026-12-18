import config
import os
from functools import lru_cache
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS

def get_embeddings_model():
    return GoogleGenerativeAIEmbeddings(model=config.EMBEDDING_MODEL_NAME, google_api_key=config.GEMINI_API_KEY)

@lru_cache(maxsize=1)
def get_vectorstore():
    if not os.path.exists(config.FAISS_DB_DIR):
        raise FileNotFoundError(f"FAISS DB directory not found at {config.FAISS_DB_DIR}. Please run build_index.py first.")
        
    return FAISS.load_local(
        folder_path=config.FAISS_DB_DIR,
        embeddings=get_embeddings_model(),
        # This path contains the application’s bundled, repository-controlled index.
        allow_dangerous_deserialization=True
    )

def retrieve_documents(query: str, k: int = config.RETRIEVAL_TOP_K):
    vectorstore = get_vectorstore()
    retriever = vectorstore.as_retriever(search_kwargs={"k": k})
    return retriever.invoke(query)

def retrieve_documents_with_scores(query: str, k: int = config.RETRIEVAL_TOP_K):
    vectorstore = get_vectorstore()
    return vectorstore.similarity_search_with_relevance_scores(query, k=k)
