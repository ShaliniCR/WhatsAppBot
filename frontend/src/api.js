const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const api = {
  campaigns: () => request("/campaigns"),
  sendCampaign: (id, sessionId) =>
    request(`/campaigns/${id}/send`, { method: "POST", body: JSON.stringify({ session_id: sessionId }) }),
  chatText: (sessionId, message) =>
    request("/chat", { method: "POST", body: JSON.stringify({ session_id: sessionId, type: "text", message }) }),
  chatButton: (sessionId, campaignId, buttonId) =>
    request("/chat", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId, type: "button", button_id: buttonId, campaign_id: campaignId }),
    }),
  reset: (sessionId) => request(`/sessions/${sessionId}/reset`, { method: "POST" }),
};
