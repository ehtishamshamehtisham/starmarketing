import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSiteContent } from "../../context/SiteContentContext";
import { answerSiteQuestion, getWelcomeMessage } from "../../utils/siteAssistant";

const CHAT_STORAGE_KEY = "starmarketing_chat_v1";

function loadInitialMessages(content) {
  try {
    const saved = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
  return [getWelcomeMessage(content)];
}

function BotAvatar({ size = 28 }) {
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className="chatbot-bot-svg"
    >
      <path
        d="M18 4.5V8.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="4.2" r="2" fill="currentColor" />
      <rect
        x="6"
        y="9"
        width="24"
        height="19"
        rx="9.5"
        fill="#FFFFFF"
      />
      <rect x="10" y="14" width="16" height="8.5" rx="4.25" fill="#1E1C18" />
      <circle cx="14.5" cy="18.2" r="1.7" fill="#E8C684" />
      <circle cx="21.5" cy="18.2" r="1.7" fill="#E8C684" />
      <path
        d="M14.5 24.8C15.5 25.7 16.7 26.1 18 26.1C19.3 26.1 20.5 25.7 21.5 24.8"
        stroke="#856B40"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SiteChatbot() {
  const { pathname } = useLocation();
  const { content } = useSiteContent();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState(() => loadInitialMessages(content));

  const endRef = useRef(null);
  const inputRef = useRef(null);
  const replyTimerRef = useRef(null);

  const isHiddenRoute = pathname.startsWith("/admin");

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  if (isHiddenRoute) return null;

  const sendQuery = (rawText) => {
    const trimmed = String(rawText || "").trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = window.setTimeout(() => {
      const reply = answerSiteQuestion(trimmed, content);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          ...reply,
        },
      ]);
      setIsTyping(false);
    }, 320);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleReset = () => {
    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    setIsTyping(false);
    setMessages([getWelcomeMessage(content)]);
  };

  return (
    <div className="chatbot-root">
      {!isOpen ? (
        <div className="chatbot-trigger-wrap">
          <button
            type="button"
            className="chatbot-hint-pill"
            onClick={() => setIsOpen(true)}
          >
            Chat with us
          </button>
          <button
            type="button"
            className="chatbot-circle-btn"
            onClick={() => setIsOpen(true)}
            aria-label="Open customer support chat bot"
          >
            <BotAvatar size={32} />
            <span className="chatbot-online-dot" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <section
          className="chatbot-panel"
          role="dialog"
          aria-label="Star Marketing Customer Chat Bot"
        >
          <header className="chatbot-header">
            <div className="chatbot-header__id">
              <span className="chatbot-header__avatar">
                <BotAvatar size={24} />
                <span className="chatbot-online-dot" aria-hidden="true" />
              </span>
              <div>
                <div className="chatbot-header__title">Star Marketing Help Bot</div>
                <div className="chatbot-header__status">Ask about products, brands &amp; prices</div>
              </div>
            </div>
            <div className="chatbot-header__controls">
              <button
                type="button"
                className="chatbot-header__btn"
                onClick={handleReset}
                title="Start new conversation"
              >
                New Chat
              </button>
              <button
                type="button"
                className="chatbot-header__close"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize bot"
              >
                ×
              </button>
            </div>
          </header>

          <div className="chatbot-messages" data-lenis-prevent>
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`chatbot-msg chatbot-msg--${isUser ? "user" : "bot"}`}
                >
                  <div className="chatbot-msg-row">
                    {!isUser ? (
                      <span className="chatbot-msg-avatar" aria-hidden="true">
                        <BotAvatar size={18} />
                      </span>
                    ) : null}
                    <div className="chatbot-bubble">{msg.text}</div>
                  </div>

                  {Array.isArray(msg.cards) && msg.cards.length > 0 ? (
                    <div className="chatbot-cards">
                      {msg.cards.map((card, idx) => (
                        <Link
                          key={`${card.to}-${idx}`}
                          to={card.to}
                          className="chatbot-card"
                          onClick={() => {
                            if (window.innerWidth <= 768) setIsOpen(false);
                          }}
                        >
                          {card.image ? (
                            <img
                              src={card.image}
                              alt={card.title}
                              className="chatbot-card__img"
                              loading="lazy"
                            />
                          ) : null}
                          <div className="chatbot-card__body">
                            <strong>{card.title}</strong>
                            {card.subtitle ? <span>{card.subtitle}</span> : null}
                          </div>
                          <span className="chatbot-card__arrow" aria-hidden="true">
                            ↗
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {Array.isArray(msg.actions) && msg.actions.length > 0 ? (
                    <div className="chatbot-actions">
                      {msg.actions.map((act, idx) =>
                        act.external ? (
                          <a
                            key={idx}
                            href={act.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="chatbot-action-btn chatbot-action-btn--primary"
                          >
                            {act.label}
                          </a>
                        ) : (
                          <Link
                            key={idx}
                            to={act.to}
                            className="chatbot-action-btn"
                            onClick={() => {
                              if (window.innerWidth <= 768) setIsOpen(false);
                            }}
                          >
                            {act.label}
                          </Link>
                        )
                      )}
                    </div>
                  ) : null}

                  {Array.isArray(msg.suggestions) && msg.suggestions.length > 0 ? (
                    <div className="chatbot-chips">
                      {msg.suggestions.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          className="chatbot-chip"
                          onClick={() => sendQuery(chip)}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {isTyping ? (
              <div className="chatbot-msg chatbot-msg--bot">
                <div className="chatbot-msg-row">
                  <span className="chatbot-msg-avatar" aria-hidden="true">
                    <BotAvatar size={18} />
                  </span>
                  <div className="chatbot-bubble chatbot-typing" aria-label="Bot is typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <form className="chatbot-composer" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message Star AI Bot..."
              aria-label="Message Star AI Bot"
            />
            <button
              type="submit"
              className="chatbot-send"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
