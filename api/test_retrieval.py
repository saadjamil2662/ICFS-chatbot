import os
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS

embedding_model = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2")
vector_store = FAISS.load_local("faiss_index", embedding_model, allow_dangerous_deserialization=True)

query = "What is the procedure for encashing a Premium Prize Bond in the event of a death case?"
docs = vector_store.similarity_search(query, k=8)

for i, doc in enumerate(docs):
    print(f"--- DOC {i+1} ---")
    print(doc.page_content)
    print("---")
