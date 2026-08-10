import sys
import os

# Fix Vercel's path resolution so it can find the 'app' and 'config' modules inside the api/ folder
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.api.main import app

# This allows local testing via 'python index.py'
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
