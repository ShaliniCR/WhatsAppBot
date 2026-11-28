"""Offline tests: routing, memory, campaign context and endpoints with a fake LLM (no API key needed)."""
from fastapi.testclient import TestClient
from langchain_core.language_models.fake_chat_models import FakeListChatModel

from app import main
from app.agent import DentalAgent


class RecordingLLM(FakeListChatModel):
    calls: list = []

    def invoke(self, messages, *a, **kw):
        self.calls.append(messages)
        return super().invoke(messages, *a, **kw)


def make_client():
    llm = RecordingLLM(responses=["ok"] * 50)
    llm.calls = []
    main.agent = DentalAgent(llm=llm)
    return TestClient(main.app), llm


def test_health_and_campaigns():
    c, _ = make_client()
    assert c.get("/health").json()["status"] == "ok"
    camps = c.get("/campaigns").json()
    assert len(camps) == 3
    assert all([b["title"] for b in x["buttons"]] == ["I'm Interested", "Not Interested"] for x in camps)


def test_business_qa_mode_and_memory():
    c, llm = make_client()
    r = c.post("/chat", json={"session_id": "s1", "message": "What are your timings?"}).json()
    assert r["mode"] == "business_qa" and r["reply"] == "ok"
    c.post("/chat", json={"session_id": "s1", "message": "And Sunday?"})
    last = llm.calls[-1]
    assert "Tuesday to Saturday" in last[0].content  # knowledge in system prompt
    assert [m.content for m in last[1:]] == ["What are your timings?", "ok", "And Sunday?"]


def test_campaign_buttons_and_followup():
    c, llm = make_client()
    sent = c.post("/campaigns/whitening-festive/send", json={"session_id": "s2"}).json()
    assert len(sent["buttons"]) == 2
    r = c.post("/chat", json={"session_id": "s2", "type": "button", "button_id": "interested",
                              "campaign_id": "whitening-festive"}).json()
    assert r["mode"] == "campaign_interested"
    assert "9,000" in llm.calls[-1][0].content
    r = c.post("/chat", json={"session_id": "s2", "message": "is it valid in January?"}).json()
    assert r["mode"] == "campaign_qa" and r["active_campaign_id"] == "whitening-festive"
    assert "15 January 2027" in llm.calls[-1][0].content


def test_not_interested_and_switch():
    c, llm = make_client()
    c.post("/campaigns/checkup-camp/send", json={"session_id": "s3"})
    r = c.post("/chat", json={"session_id": "s3", "type": "button", "button_id": "not_interested",
                              "campaign_id": "checkup-camp"}).json()
    assert r["mode"] == "campaign_declined"
    assert "not_interested" in llm.calls[-1][0].content
    c.post("/campaigns/braces-aligners/send", json={"session_id": "s3"})
    r = c.post("/chat", json={"session_id": "s3", "message": "EMI?"}).json()
    assert r["active_campaign_id"] == "braces-aligners"
    assert "0% EMI" in llm.calls[-1][0].content


def test_validation_and_reset():
    c, _ = make_client()
    assert c.post("/chat", json={"session_id": "s4", "message": ""}).status_code == 422
    assert c.post("/chat", json={"session_id": "s4", "type": "button", "button_id": "interested",
                                 "campaign_id": "nope"}).status_code == 422
    assert c.post("/campaigns/nope/send", json={"session_id": "s4"}).status_code == 404
    c.post("/campaigns/checkup-camp/send", json={"session_id": "s4"})
    c.post("/sessions/s4/reset")
    assert c.post("/chat", json={"session_id": "s4", "message": "hi"}).json()["mode"] == "business_qa"


def test_no_llm_fallback():
    main.agent = DentalAgent(use_env_llm=False)
    r = TestClient(main.app).post("/chat", json={"session_id": "s5", "message": "hi"}).json()
    assert r["error"] == "llm_not_configured" and "73861 02171" in r["reply"]
