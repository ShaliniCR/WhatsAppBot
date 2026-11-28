import { useEffect, useRef, useState } from "react";
import { formatWhatsApp, timeLabel } from "../format.jsx";
import {
  AttachIcon, BackIcon, CallIcon, CameraIcon, EmojiIcon, LockIcon, MenuIcon, MicIcon,
  ReplyIcon, SendIcon, Ticks, ToothAvatar, VerifiedIcon, VideoIcon,
} from "./Icons.jsx";

const TailIn = () => (
  <span className="tail tail-in" aria-hidden="true">
    <svg viewBox="0 0 8 13" width="8" height="13">
      <path fill="currentColor" d="M1.533 3.568 8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
    </svg>
  </span>
);
const TailOut = () => (
  <span className="tail tail-out" aria-hidden="true">
    <svg viewBox="0 0 8 13" width="8" height="13">
      <path fill="currentColor" d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" />
    </svg>
  </span>
);

function ChatHeader({ typing, onBack }) {
  return (
    <header className="wa-header">
      <button className="icon-btn" onClick={onBack} aria-label="Close chat">
        <BackIcon />
      </button>
      <ToothAvatar size={38} />
      <div className="wa-header-text">
        <div className="wa-name">
          Srishti Dental Clinic <VerifiedIcon />
        </div>
        <div className="wa-status">{typing ? "typing…" : "online"}</div>
      </div>
      <div className="wa-header-actions">
        <span className="icon-btn" aria-hidden="true"><VideoIcon /></span>
        <span className="icon-btn" aria-hidden="true"><CallIcon /></span>
        <span className="icon-btn" aria-hidden="true"><MenuIcon /></span>
      </div>
    </header>
  );
}

function ReplyButtons({ msg, onTap }) {
  return (
    <div className="reply-buttons">
      {msg.buttons.map((b) => (
        <button
          key={b.id}
          className={`reply-btn ${msg.chosen === b.id ? "chosen" : ""}`}
          disabled={!!msg.chosen}
          onClick={() => onTap(msg, b)}
          aria-label={b.title}
        >
          <ReplyIcon /> {b.title}
        </button>
      ))}
    </div>
  );
}

function MessageBubble({ msg, first, onTap }) {
  const out = msg.from === "me";
  return (
    <div className={`row ${out ? "row-out" : "row-in"} ${first ? "first" : ""}`}>
      <div className={`bubble ${out ? "out" : "in"} ${first ? "has-tail" : ""} ${msg.buttons ? "with-buttons" : ""}`}>
        {first && (out ? <TailOut /> : <TailIn />)}
        {msg.quote && (
          <div className="quote">
            <div className="quote-name">Srishti Dental Clinic</div>
            <div className="quote-text">{msg.quote}</div>
          </div>
        )}
        <div className="bubble-body">
          <span className="text">{formatWhatsApp(msg.text)}</span>
          <span className="meta-spacer" />
          <span className="meta">
            {timeLabel(msg.time)}
            {out && <Ticks status={msg.status} />}
          </span>
        </div>
        {msg.buttons && <ReplyButtons msg={msg} onTap={onTap} />}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="row row-in first">
      <div className="bubble in has-tail typing" aria-label="Srishti Dental Clinic is typing">
        <TailIn />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
    </div>
  );
}

function InputBar({ onSend }) {
  const [text, setText] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText("");
  };
  return (
    <form className="wa-input" onSubmit={submit}>
      <div className="wa-field">
        <span className="field-icon" aria-hidden="true"><EmojiIcon /></span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message"
          aria-label="Type a message"
          maxLength={2000}
          autoFocus
        />
        <span className="field-icon rotate" aria-hidden="true"><AttachIcon /></span>
        {!text && <span className="field-icon" aria-hidden="true"><CameraIcon /></span>}
      </div>
      <button className="send-btn" type="submit" aria-label={text ? "Send" : "Voice message"}>
        {text ? <SendIcon /> : <MicIcon />}
      </button>
    </form>
  );
}

export default function ChatWindow({ messages, typing, onSend, onTapButton, onClose }) {
  const listRef = useRef(null);
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  return (
    <div className="wa-chat">
      <ChatHeader typing={typing} onBack={onClose} />
      <div className="wa-body" ref={listRef}>
        <div className="chip date-chip">TODAY</div>
        <div className="chip enc-chip">
          <LockIcon /> Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or
          share them.
        </div>
        <div className="chip biz-chip">This business uses a secure service from Meta to manage this chat.</div>
        {messages.map((m, i) => (
          <MessageBubble
            key={m.id}
            msg={m}
            first={i === 0 || messages[i - 1].from !== m.from}
            onTap={onTapButton}
          />
        ))}
        {typing && <TypingIndicator />}
      </div>
      <InputBar onSend={onSend} />
    </div>
  );
}
