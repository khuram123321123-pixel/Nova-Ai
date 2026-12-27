
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Send, Plus, MessageSquare, Trash2, Menu, Sparkles } from "lucide-react";
import "./style.css";

function App() {
  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("nova-chats")) || [];
    } catch {
      return [];
    }
  });
  const [active, setActive] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("nova-chats", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, loading]);

  const currentChat = chats.find(c => c.id === active);

  function newChat() {
    setActive(null);
    setMessage("");
  }

  function deleteChat(id) {
    setChats(prev => prev.filter(c => c.id !== id));
    if (active === id) setActive(null);
  }

  async function sendMessage() {
    const text = message.trim();
    if (!text || loading) return;

    const id = active || Date.now().toString();
    const existing = chats.find(c => c.id === id);
    const updated = existing
      ? chats.map(c => c.id === id
          ? { ...c, messages: [...c.messages, { role: "user", content: text }] }
          : c)
      : [...chats, {
          id,
          title: text.slice(0, 35),
          messages: [{ role: "user", content: text }]
        }];

    setChats(updated);
    setActive(id);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");

      setChats(prev => prev.map(c => c.id === id
        ? { ...c, messages: [...c.messages, {
            role: "assistant",
            content: data.reply || "I couldn't generate a response."
          }] }
        : c));
    } catch (error) {
      setChats(prev => prev.map(c => c.id === id
        ? { ...c, messages: [...c.messages, {
            role: "assistant",
            content: "Sorry, NOVA could not connect. Please try again."
          }] }
        : c));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <aside className={`sidebar ${sidebar ? "" : "hidden"}`}>
        <div className="brand"><Sparkles /> NOVA</div>
        <button className="new-chat" onClick={newChat}><Plus size={18}/> New Chat</button>
        <p className="history-label">RECENT CHATS</p>
        <div className="history">
          {chats.map(chat => (
            <div className={`history-item ${active === chat.id ? "selected" : ""}`} key={chat.id}>
              <button onClick={() => setActive(chat.id)}>
                <MessageSquare size={16}/>
                <span>{chat.title}</span>
              </button>
              <button className="delete" onClick={() => deleteChat(chat.id)}><Trash2 size={15}/></button>
            </div>
          ))}
        </div>
        <div className="sidebar-bottom">Your AI. Your Universe.</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setSidebar(!sidebar)}><Menu/></button>
          <span>NOVA AI</span>
          <span className="online"><i/> Online</span>
        </header>

        <section className="conversation">
          {!currentChat ? (
            <div className="welcome">
              <div className="welcome-icon"><Sparkles size={32}/></div>
              <h1>Meet <span>NOVA</span></h1>
              <p>Your intelligent AI companion. Ask anything, explore everything.</p>
              <div className="suggestions">
                {["Explain artificial intelligence","Help me learn something new","Give me creative ideas"].map(s => (
                  <button key={s} onClick={() => setMessage(s)}>{s} ↗</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {currentChat.messages.map((m, i) => (
                <div className={`message ${m.role}`} key={i}>
                  <div className="avatar">{m.role === "user" ? "You" : <Sparkles size={18}/>}</div>
                  <div className="message-content">{m.content}</div>
                </div>
              ))}
              {loading && <div className="typing">NOVA is thinking...</div>}
              <div ref={bottomRef}/>
            </div>
          )}
        </section>

        <div className="composer-wrap">
          <div className="composer">
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Message NOVA..."
              rows="1"
            />
            <button onClick={sendMessage} disabled={!message.trim() || loading}><Send size={19}/></button>
          </div>
          <p> N O V A  can make mistakes. Verify important information.</p>
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
