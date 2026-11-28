import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import ChatWindow from "./components/ChatWindow.jsx";
import SimulationPanel from "./components/SimulationPanel.jsx";
import Website from "./components/Website.jsx";

const SESSION_KEY = "srishti_session_id";
const MESSAGES_KEY = "srishti_messages";
const GREETING =
  "Hello! 👋 Welcome to *Srishti Dental Clinic*, Madhapur.\nHow can we help you today? You can ask about treatments, timings, location or booking.";
const OFFLINE_REPLY =
  "Sorry, we couldn't reach our assistant just now. Please try again, or call/WhatsApp us at +91 73861 02171.";

const uid = () =>
  (crypto.randomUUID && crypto.randomUUID()) || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const nowIso = () => new Date().toISOString();

function safeGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

function loadSession() {
  let id = safeGet(SESSION_KEY);
  if (!id) {
    id = uid();
    safeSet(SESSION_KEY, id);
  }
  return id;
}
function loadMessages() {
  try { return JSON.parse(safeGet(MESSAGES_KEY)) || []; } catch { return []; }
}

export default function App() {
  const [sessionId, setSessionId] = useState(loadSession);
  const [messages, setMessages] = useState(loadMessages);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const [campaigns, setCampaigns] = useState([]);
  const [simError, setSimError] = useState("");
  const [simBusy, setSimBusy] = useState(false);

  useEffect(() => safeSet(MESSAGES_KEY, JSON.stringify(messages)), [messages]);

  // The free-tier backend sleeps when idle and takes ~30-60s to wake, so keep retrying.
  useEffect(() => {
    let cancelled = false;
    let timer;
    const load = (attempt = 0) => {
      api
        .campaigns()
        .then((data) => {
          if (cancelled) return;
          setCampaigns(data);
          setSimError("");
        })
        .catch(() => {
          if (cancelled) return;
          if (attempt < 30) {
            setSimError("Waking up the server, please wait a few seconds…");
            timer = setTimeout(() => load(attempt + 1), 4000);
          } else {
            setSimError("Backend not reachable. Please refresh the page.");
          }
        });
    };
    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const add = (msg) => setMessages((m) => [...m, msg]);
  const patch = (id, changes) => setMessages((m) => m.map((x) => (x.id === id ? { ...x, ...changes } : x)));

  const openChat = useCallback(() => {
    setOpen(true);
    setMessages((m) => (m.length ? m : [{ id: uid(), from: "biz", text: GREETING, time: nowIso() }]));
  }, []);

  // Sends a user message, shows ticks + typing, then appends the agent reply.
  const converse = async (userMsg, call) => {
    add(userMsg);
    setTimeout(() => patch(userMsg.id, { status: "delivered" }), 300);
    setPending((p) => p + 1);
    try {
      let res;
      for (let attempt = 0; ; attempt++) {
        try {
          res = await call();
          break;
        } catch (err) {
          if (attempt >= 3) throw err; // ~15s of retries covers a backend cold start
          await new Promise((r) => setTimeout(r, 5000));
        }
      }
      patch(userMsg.id, { status: "read" });
      add({ id: uid(), from: "biz", text: res.reply, time: res.timestamp || nowIso() });
    } catch {
      patch(userMsg.id, { status: "delivered" });
      add({ id: uid(), from: "biz", text: OFFLINE_REPLY, time: nowIso() });
    } finally {
      setPending((p) => p - 1);
    }
  };

  const sendText = (text) =>
    converse({ id: uid(), from: "me", text, time: nowIso(), status: "sent" }, () => api.chatText(sessionId, text));

  const tapButton = (campaignMsg, button) => {
    patch(campaignMsg.id, { chosen: button.id });
    const quote = campaignMsg.text.split("\n")[0].replace(/\*/g, "");
    converse(
      { id: uid(), from: "me", text: button.title, quote, time: nowIso(), status: "sent" },
      () => api.chatButton(sessionId, campaignMsg.campaignId, button.id),
    );
  };

  const sendCampaign = async (campaign) => {
    setSimBusy(true);
    setSimError("");
    try {
      const res = await api.sendCampaign(campaign.id, sessionId);
      setOpen(true);
      add({
        id: res.message_id,
        from: "biz",
        text: res.text,
        time: res.timestamp,
        buttons: res.buttons,
        campaignId: res.campaign_id,
      });
    } catch {
      setSimError("Could not send the campaign. Is the API running?");
    } finally {
      setSimBusy(false);
    }
  };

  const reset = async () => {
    api.reset(sessionId).catch(() => {});
    const id = uid();
    safeSet(SESSION_KEY, id);
    setSessionId(id);
    setMessages(open ? [{ id: uid(), from: "biz", text: GREETING, time: nowIso() }] : []);
  };

  return (
    <div className={`app ${open ? "chat-open" : ""}`}>
      <Website onOpenChat={openChat} />
      {!open && (
        <button className="sim-tab" onClick={openChat}>📣 Campaign Simulator</button>
      )}
      {open && (
        <div className="dock">
          <SimulationPanel
            campaigns={campaigns}
            error={simError}
            busy={simBusy}
            onSend={sendCampaign}
            onReset={reset}
          />
          <div className="phone">
            <div className="phone-notch" />
            <div className="phone-screen">
              <ChatWindow
                messages={messages}
                typing={pending > 0}
                onSend={sendText}
                onTapButton={tapButton}
                onClose={() => setOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
