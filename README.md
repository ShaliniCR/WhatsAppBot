# Srishti Dental WhatsApp Agent (Simulation)

A WhatsApp look-alike chat for Srishti Dental Clinic, powered by a LangGraph agent on Claude Haiku 5.5.

- **Requirement 1:** mock clinic website → floating WhatsApp icon → chat with the agent about services, doctor, timings, location, pricing and booking.
- **Requirement 2:** a campaign simulator sends 3 campaigns, each with *I'm Interested* / *Not Interested* buttons; the agent answers in the context of that campaign.

Specs (written first, Spec-Driven Development) live in [`specs/`](specs/).

## Structure
```
specs/      product, agent, API, UI specs + task plan
backend/    FastAPI + LangGraph agent
  app/main.py        endpoints (/health, /campaigns, /campaigns/{id}/send, /chat, /sessions/{id}/reset)
  app/agent.py       StateGraph: router → business_qa | campaign_qa | campaign_interested | campaign_declined
  app/prompts.py     persona, hard rules, per-mode instructions
  app/data/          clinic.json (knowledge base), campaigns.json
  tests/             offline tests with a fake LLM
frontend/   React (Vite) website, WhatsApp UI, campaign simulator
```

## Run locally

Requires Python 3.11+ and Node 18+.

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then put your key in ANTHROPIC_API_KEY
uvicorn app.main:app --reload --port 8000
```
Check http://localhost:8000/health. Without a key the API still runs and the chat replies with a polite fallback.

Tests (no API key needed): `pip install pytest && python -m pytest -q`

### Frontend
```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:8000
npm run dev
```
Open http://localhost:5173.

> Windows note: if `npm run build` fails with "An Application Control policy has blocked this file" (rollup native binary), `package.json` already overrides rollup with `@rollup/wasm-node`; delete `node_modules` and `package-lock.json` and reinstall.

## Deploy
- **Backend (Render):** "New → Blueprint" with `render.yaml`, or a Python web service with root `backend`, start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `ANTHROPIC_API_KEY` and `FRONTEND_ORIGINS` (your frontend URL) as environment variables. Health check: `/health`.
- **Frontend (Vercel/Netlify):** root `frontend`, build `npm run build`, output `dist`, env `VITE_API_URL=<backend URL>`.

Never commit `.env`; the API key is only read from the environment.

## Notes
- Session memory is in-process (LangGraph `MemorySaver`), so it resets when the backend restarts. The browser keeps its session id and chat history in localStorage.
- The clinic does not publish treatment prices, so the agent never quotes them; campaign offer prices come from `campaigns.json`.
