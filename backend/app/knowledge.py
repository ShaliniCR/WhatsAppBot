"""Loads the clinic knowledge base and campaigns from JSON data files."""
import json
from functools import lru_cache
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"

STANDARD_BUTTONS = [
    {"id": "interested", "title": "I'm Interested"},
    {"id": "not_interested", "title": "Not Interested"},
]


def _render(value, indent: int = 0) -> str:
    pad = "  " * indent
    if isinstance(value, dict):
        lines = []
        for k, v in value.items():
            if isinstance(v, (dict, list)):
                lines.append(f"{pad}{k}:")
                lines.append(_render(v, indent + 1))
            else:
                lines.append(f"{pad}{k}: {v}")
        return "\n".join(lines)
    if isinstance(value, list):
        out = []
        for item in value:
            if isinstance(item, dict) and set(item) == {"q", "a"}:
                out.append(f"{pad}- Q: {item['q']} A: {item['a']}")
            elif isinstance(item, (dict, list)):
                out.append(f"{pad}-\n{_render(item, indent + 1)}")
            else:
                out.append(f"{pad}- {item}")
        return "\n".join(out)
    return f"{pad}{value}"


@lru_cache
def load_clinic() -> dict:
    return json.loads((DATA_DIR / "clinic.json").read_text(encoding="utf-8"))


@lru_cache
def load_knowledge() -> str:
    return _render(load_clinic())


@lru_cache
def load_campaigns() -> list[dict]:
    return json.loads((DATA_DIR / "campaigns.json").read_text(encoding="utf-8"))


def get_campaign(campaign_id: str) -> dict | None:
    return next((c for c in load_campaigns() if c["id"] == campaign_id), None)


def render_campaign(campaign_id: str) -> str:
    c = get_campaign(campaign_id)
    if not c:
        return ""
    return f"Campaign: {c['title']} (id: {c['id']})\nMessage sent to the user:\n{c['message']}\n\nFull details:\n{_render(c['details'])}"


def public_campaign(c: dict) -> dict:
    return {"id": c["id"], "title": c["title"], "message": c["message"], "buttons": STANDARD_BUTTONS}
