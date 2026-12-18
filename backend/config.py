import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# API Keys
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# LLM Configuration
CHAT_MODEL_NAME = os.getenv("MODEL_NAME", "gemini-3.5-flash-lite")
EMBEDDING_MODEL_NAME = "models/gemini-embedding-2"

# Retrieval Configuration
RETRIEVAL_TOP_K = 6

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
KNOWLEDGE_BASE_PATH = os.path.join(BASE_DIR, "knowledge_base.json")
VECTOR_INDEX_PATH = os.path.join(BASE_DIR, "vectors.json.gz")

# Business Logic Config
PROFIT_RATE_PPB = os.getenv("PROFIT_RATE_PPB")
