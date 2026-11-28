# API Spec (FastAPI)

Base URL: `http://localhost:8000` locally; deployed URL in production.
CORS: origins from env `FRONTEND_ORIGINS` (comma-separated, default `http://localhost:5173`); `*` allowed for demos.
All bodies are JSON. Times are ISO-8601 UTC.

## GET /health
200 → `{ "status": "ok", "model": "claude-haiku-5-5", "llm_configured": true }`

## GET /campaigns
200 →
```json
[
  {
    "id": "checkup-camp",
    "title": "Free Dental Check-up Camp",
    "message": "🦷 *Free Dental Check-up Camp* ...",
    "buttons": [
      { "id": "interested", "title": "I'm Interested" },
      { "id": "not_interested", "title": "Not Interested" }
    ]
  }
]
```
Exactly 3 campaigns: `checkup-camp`, `whitening-festive`, `braces-aligners`.

## POST /campaigns/{id}/send
Records the campaign broadcast in the session (so the agent has it as context) and returns the message to render.

Request: `{ "session_id": "string (required, 1-100 chars)" }`

200 →
```json
{
  "message_id": "uuid",
  "campaign_id": "whitening-festive",
  "text": "✨ *Teeth Whitening Festive Offer* ...",
  "buttons": [ { "id": "interested", "title": "I'm Interested" }, { "id": "not_interested", "title": "Not Interested" } ],
  "timestamp": "2026-11-28T10:00:00Z"
}
```
404 → `{ "detail": "Campaign not found" }`

## POST /chat
Request:
```json
{
  "session_id": "string (required)",
  "type": "text | button",
  "message": "string (required when type=text, max 2000 chars)",
  "button_id": "interested | not_interested (required when type=button)",
  "campaign_id": "string (required when type=button)"
}
```
200 →
```json
{
  "reply": "string",
  "mode": "business_qa | campaign_qa | campaign_interested | campaign_declined",
  "active_campaign_id": "string | null",
  "timestamp": "2026-11-28T10:00:05Z",
  "error": null
}
```
- On LLM failure: still 200 with a polite fallback `reply` and `error` set to a short code (`llm_unavailable`).
- 422 on validation errors (missing message, unknown button id, unknown campaign id).

## POST /sessions/{session_id}/reset
Clears memory for a session. 200 → `{ "status": "reset" }`

## Errors
Standard FastAPI `{ "detail": ... }`.

## Configuration (env)
| Var | Required | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes (for replies) | – |
| `ANTHROPIC_MODEL` | no | `claude-haiku-5-5` |
| `FRONTEND_ORIGINS` | no | `http://localhost:5173` |

Frontend env: `VITE_API_URL` (default `http://localhost:8000`).
