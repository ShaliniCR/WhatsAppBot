"""FastAPI app (see specs/api-spec.md)."""
import os
import uuid
from datetime import datetime, timezone
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator

load_dotenv()

from .agent import DEFAULT_MODEL, DentalAgent  # noqa: E402
from .knowledge import STANDARD_BUTTONS, get_campaign, load_campaigns, public_campaign  # noqa: E402

app = FastAPI(title="Srishti Dental WhatsApp Agent", version="1.0.0")

origins = [o.strip() for o in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials="*" not in origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = DentalAgent()


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


SessionId = Field(..., min_length=1, max_length=100)


class SendCampaignRequest(BaseModel):
    session_id: str = SessionId


class ChatRequest(BaseModel):
    session_id: str = SessionId
    type: Literal["text", "button"] = "text"
    message: str | None = Field(None, max_length=2000)
    button_id: Literal["interested", "not_interested"] | None = None
    campaign_id: str | None = None

    @model_validator(mode="after")
    def check(self):
        if self.type == "text" and not (self.message and self.message.strip()):
            raise ValueError("message is required when type=text")
        if self.type == "button":
            if not self.button_id:
                raise ValueError("button_id is required when type=button")
            if not self.campaign_id or not get_campaign(self.campaign_id):
                raise ValueError("a valid campaign_id is required when type=button")
        return self


@app.get("/")
def root():
    return {"service": "Srishti Dental WhatsApp Agent", "health": "/health", "docs": "/docs"}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model": os.getenv("ANTHROPIC_MODEL", DEFAULT_MODEL),
        "llm_configured": agent.llm is not None,
    }


@app.get("/campaigns")
def list_campaigns():
    return [public_campaign(c) for c in load_campaigns()]


@app.post("/campaigns/{campaign_id}/send")
def send_campaign(campaign_id: str, body: SendCampaignRequest):
    campaign = get_campaign(campaign_id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    agent.record_campaign(body.session_id, campaign_id)
    return {
        "message_id": str(uuid.uuid4()),
        "campaign_id": campaign_id,
        "text": campaign["message"],
        "buttons": STANDARD_BUTTONS,
        "timestamp": now(),
    }


@app.post("/chat")
def chat(body: ChatRequest):
    if body.type == "button":
        result = agent.chat(body.session_id, button_id=body.button_id, campaign_id=body.campaign_id)
    else:
        result = agent.chat(body.session_id, message=body.message.strip())
    return {**result, "timestamp": now()}


@app.post("/sessions/{session_id}/reset")
def reset_session(session_id: str):
    agent.reset(session_id)
    return {"status": "reset"}
