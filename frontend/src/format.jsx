// WhatsApp-style text formatting: *bold*, _italic_, ~strike~, ```mono``` and line breaks.
const TOKEN = /(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|```[^`]+```)/g;

function formatLine(line, keyPrefix) {
  const parts = line.split(TOKEN);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (/^\*[^*\n]+\*$/.test(part)) return <strong key={key}>{part.slice(1, -1)}</strong>;
    if (/^_[^_\n]+_$/.test(part)) return <em key={key}>{part.slice(1, -1)}</em>;
    if (/^~[^~\n]+~$/.test(part)) return <s key={key}>{part.slice(1, -1)}</s>;
    if (/^```[^`]+```$/.test(part)) return <code key={key}>{part.slice(3, -3)}</code>;
    return part;
  });
}

export function formatWhatsApp(text = "") {
  // Models sometimes emit markdown **bold**; normalise it to WhatsApp *bold*.
  const normalised = text.replace(/\*\*([^*\n]+)\*\*/g, "*$1*");
  const lines = normalised.split("\n");
  return lines.map((line, i) => (
    <span key={i}>
      {formatLine(line, i)}
      {i < lines.length - 1 && <br />}
    </span>
  ));
}

export function timeLabel(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).toLowerCase();
}
