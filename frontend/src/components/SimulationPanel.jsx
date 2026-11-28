const EMOJI = { "checkup-camp": "🦷", "whitening-festive": "✨", "braces-aligners": "😁" };

export default function SimulationPanel({ campaigns, error, busy, onSend, onReset }) {
  return (
    <aside className="sim-panel" aria-label="Campaign simulator">
      <h2>Campaign Simulator</h2>
      <p className="sim-help">Send a campaign as Srishti Dental. It appears in the chat with two reply buttons.</p>
      {error && <p className="sim-error">{error}</p>}
      <div className="sim-buttons">
        {campaigns.map((c) => (
          <button key={c.id} className="sim-btn" disabled={busy} onClick={() => onSend(c)}>
            <span className="sim-emoji">{EMOJI[c.id] || "📣"}</span>
            <span>{c.title}</span>
          </button>
        ))}
      </div>
      <button className="sim-reset" onClick={onReset}>Reset chat</button>
    </aside>
  );
}
