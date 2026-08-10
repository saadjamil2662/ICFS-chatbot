from app.api.main import app

# This allows local testing via 'python index.py'
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
