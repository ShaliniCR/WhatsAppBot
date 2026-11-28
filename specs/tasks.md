# Implementation Tasks

## Phase 0: Specs
- [x] product-spec.md, agent-spec.md, api-spec.md, ui-spec.md, tasks.md

## Phase 1: Data
- [x] T1 `backend/app/data/clinic.json` from the clinic knowledge base (overview, contact, hours, doctor, services, pricing policy, payment, FAQs, data gaps)
- [x] T2 `backend/app/data/campaigns.json` with 3 campaigns and the two standard buttons

## Phase 2: Backend
- [x] T3 FastAPI app skeleton, CORS from env, `.env` loading, `GET /health`
- [x] T4 Knowledge loader + campaign renderer (`knowledge.py`)
- [x] T5 LangGraph state, router node, 4 response nodes, MemorySaver (`agent.py`)
- [x] T6 `GET /campaigns`, `POST /campaigns/{id}/send` (writes broadcast into session state)
- [x] T7 `POST /chat` (text + button), validation, LLM error fallback
- [x] T8 `POST /sessions/{id}/reset`
- [x] T9 Offline tests for routing and endpoints with a fake LLM (`tests/test_api.py`)

## Phase 3: Frontend
- [x] T10 Vite + React scaffold, `VITE_API_URL`
- [x] T11 Mock website + floating WhatsApp button
- [x] T12 Phone frame + chat header
- [x] T13 Message bubbles with tails, formatting, time, ticks
- [x] T14 Reply buttons under campaign messages (disable after tap)
- [x] T15 Typing indicator + input bar (mic/send toggle)
- [x] T16 Simulation panel with 3 campaigns + reset
- [x] T17 Session id + message persistence in localStorage

## Phase 4: Run and deploy
- [x] T18 README with local setup
- [ ] T19 Deploy backend (Render: `render.yaml`), set `ANTHROPIC_API_KEY`, `FRONTEND_ORIGINS`
- [ ] T20 Deploy frontend (Vercel/Netlify) with `VITE_API_URL`
- [ ] T21 Run the assignment test checklist on the live URLs
