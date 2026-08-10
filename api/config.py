import os
import sys
from unittest.mock import MagicMock
# Mock opentelemetry to avoid loading grpc, which fails due to OS Application Control policy
sys.modules['opentelemetry.exporter.otlp.proto.grpc.trace_exporter'] = MagicMock()

from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# API Keys
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# LLM Configuration
CHAT_MODEL_NAME = os.getenv("MODEL_NAME", "gemini-3.5-flash-lite")
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"

# Retrieval Configuration
# Since the KB is small (43 docs) and Gemini Flash has a 1M token window, 
# we retrieve all documents (k=50) to prevent FAISS from missing keywords.
RETRIEVAL_TOP_K = 50
RETRIEVAL_THRESHOLD = 0.0

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
KNOWLEDGE_BASE_PATH = os.path.join(BASE_DIR, "knowledge_base.json")
FAISS_DB_DIR = os.path.join(BASE_DIR, "faiss_index")

# Business Logic Config
PROFIT_RATE_PPB = os.getenv("PROFIT_RATE_PPB", "2.71%")
