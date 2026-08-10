import os
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

embedding_model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
vector_store = FAISS.load_local("faiss_index", embedding_model, allow_dangerous_deserialization=True)

query = "What is the procedure for encashing a Premium Prize Bond in the event of a death case?"
docs = vector_store.similarity_search(query, k=8)

for i, doc in enumerate(docs):
    print(f"--- DOC {i+1} ---")
    print(doc.page_content)
    print("---")
