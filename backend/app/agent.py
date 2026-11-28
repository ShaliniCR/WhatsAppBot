"""LangGraph agent: router + business Q&A + campaign nodes, with per-session memory."""
import logging
import os
from typing import Annotated, Any, TypedDict

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import AIMessage, AnyMessage, HumanMessage, SystemMessage
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages

from .knowledge import get_campaign, load_knowledge, render_campaign
from .prompts import build_system_prompt

log = logging.getLogger(__name__)

DEFAULT_MODEL = "claude-haiku-5-5"
FALLBACK_REPLY = (
    "Sorry, I'm having trouble replying right now. 🙏 Please call or WhatsApp us at +91 73861 02171 "
    "and our team will help you."
)
HISTORY_LIMIT = 30  # most recent messages sent to the model


def _merge_status(old: dict | None, new: dict | None) -> dict:
    return {**(old or {}), **(new or {})}


class AgentState(TypedDict, total=False):
    messages: Annotated[list[AnyMessage], add_messages]
    active_campaign_id: str | None
    campaign_status: Annotated[dict[str, str], _merge_status]
    event: str
    button_payload: str | None
    mode: str
    error: str | None


def make_llm() -> BaseChatModel | None:
    if not os.getenv("ANTHROPIC_API_KEY"):
        return None
    from langchain_anthropic import ChatAnthropic

    return ChatAnthropic(
        model=os.getenv("ANTHROPIC_MODEL", DEFAULT_MODEL),
        max_tokens=1024,
        effort="low",
        timeout=60,
        max_retries=2,
    )


def _text_of(msg: Any) -> str:
    content = getattr(msg, "content", msg)
    if isinstance(content, str):
        return content
    parts = [b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text"]
    return "".join(parts).strip()


class DentalAgent:
    def __init__(self, llm: BaseChatModel | None = None, use_env_llm: bool = True):
        self.llm = llm if llm is not None else (make_llm() if use_env_llm else None)
        self.knowledge = load_knowledge()
        self.graph = self._build()

    # ---------- graph ----------
    def _build(self):
        g = StateGraph(AgentState)
        g.add_node("router", self._router)
        for mode in ("business_qa", "campaign_qa", "campaign_interested", "campaign_declined"):
            g.add_node(mode, self._make_responder(mode))
            g.add_edge(mode, END)
        g.add_edge(START, "router")
        g.add_conditional_edges("router", lambda s: s["mode"])
        return g.compile(checkpointer=MemorySaver())

    @staticmethod
    def _router(state: AgentState) -> dict:
        if state.get("event") == "button":
            payload = state.get("button_payload")
            mode = "campaign_interested" if payload == "interested" else "campaign_declined"
            cid = state["active_campaign_id"]
            return {"mode": mode, "campaign_status": {cid: "interested" if payload == "interested" else "not_interested"}}
        if state.get("active_campaign_id"):
            return {"mode": "campaign_qa"}
        return {"mode": "business_qa"}

    def _make_responder(self, mode: str):
        def respond(state: AgentState) -> dict:
            cid = state.get("active_campaign_id") if mode != "business_qa" else None
            campaign_text = render_campaign(cid) if cid else ""
            status = (state.get("campaign_status") or {}).get(cid, "") if cid else ""
            system = build_system_prompt(self.knowledge, mode, campaign_text, status)
            history = [m for m in state["messages"] if isinstance(m, (HumanMessage, AIMessage))][-HISTORY_LIMIT:]
            while history and not isinstance(history[0], HumanMessage):
                # Anthropic needs the first message to be from the user; keep campaign text via system prompt.
                history = history[1:]
            if not history:
                history = [HumanMessage(content="Hi")]
            if self.llm is None:
                return {"messages": [AIMessage(content=FALLBACK_REPLY)], "error": "llm_not_configured"}
            try:
                result = self.llm.invoke([SystemMessage(content=system), *history])
                text = _text_of(result) or FALLBACK_REPLY
                return {"messages": [AIMessage(content=text)], "error": None}
            except Exception:  # noqa: BLE001 - any LLM failure must degrade gracefully
                log.exception("LLM call failed")
                return {"messages": [AIMessage(content=FALLBACK_REPLY)], "error": "llm_unavailable"}

        return respond

    # ---------- public API ----------
    @staticmethod
    def _config(session_id: str) -> dict:
        return {"configurable": {"thread_id": session_id}}

    def record_campaign(self, session_id: str, campaign_id: str) -> None:
        """Store a campaign broadcast in the session as a business (AI) message."""
        campaign = get_campaign(campaign_id)
        self.graph.update_state(
            self._config(session_id),
            {
                "messages": [AIMessage(content=f"[Campaign broadcast: {campaign['title']}]\n{campaign['message']}")],
                "active_campaign_id": campaign_id,
                "campaign_status": {campaign_id: "sent"},
            },
            as_node="business_qa",  # a terminal node, so no follow-up step is queued
        )

    def chat(self, session_id: str, message: str | None = None, button_id: str | None = None,
             campaign_id: str | None = None) -> dict:
        if button_id:
            label = "I'm Interested" if button_id == "interested" else "Not Interested"
            inp: AgentState = {
                "messages": [HumanMessage(content=label)],
                "event": "button",
                "button_payload": button_id,
                "active_campaign_id": campaign_id,
            }
        else:
            inp = {"messages": [HumanMessage(content=message or "")], "event": "text", "button_payload": None}
        out = self.graph.invoke(inp, self._config(session_id))
        return {
            "reply": _text_of(out["messages"][-1]),
            "mode": out["mode"],
            "active_campaign_id": out.get("active_campaign_id"),
            "error": out.get("error"),
        }

    def reset(self, session_id: str) -> None:
        self.graph.checkpointer.delete_thread(session_id)
