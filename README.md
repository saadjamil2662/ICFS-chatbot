# ICFS Prize Bond portal

The React portal uses a FastAPI chatbot backed by Gemini and the bundled FAISS index.

## Run locally

Use Node.js and Python 3.12. From the repository root:

1. Run `npm ci` and `python -m pip install -r requirements.txt`.
2. Set `GEMINI_API_KEY` in your environment or a local `.env` file. `MODEL_NAME` and `PROFIT_RATE_PPB` are optional overrides. Set the profit-rate override only after confirming the current rate.
3. Run `python api/index.py` in one terminal and `npm run dev` in another. Open `http://localhost:5173`.

Run `npm run build` to build the frontend. Use `python -m unittest discover -s backend -p test_api.py` to check the API and routing with model responses mocked. You can also build the standalone API image using `docker build -f backend/Dockerfile .`.

## Deploy on Vercel

Import the GitHub repository with the repository root as the project directory. Set `GEMINI_API_KEY` as a server-side environment variable before deploying. The Vite build serves the portal, and `api/index.py` handles `/api/chat` and `/api/health`.

After deployment, check `GET /api/health` and send a prize bond question through the chat widget. The health route checks that the API starts. A successful chat answer checks the Gemini configuration and the bundled index.

Run `python backend/build_index.py` after editing `backend/knowledge_base.json`. Commit the rebuilt index alongside the knowledge-base change.
