import { useState, useRef, useEffect } from "react";
import { sendMessage } from "../api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const ROLE_CONFIG = {
  admin:       { color: "text-amber-400",   bg: "bg-amber-500",   ring: "ring-amber-500/30",   label: "Admin" },
  engineering: { color: "text-blue-400",    bg: "bg-blue-500",    ring: "ring-blue-500/30",    label: "Engineering" },
  finance:     { color: "text-emerald-400", bg: "bg-emerald-500", ring: "ring-emerald-500/30", label: "Finance" },
  hr:          { color: "text-pink-400",    bg: "bg-pink-500",    ring: "ring-pink-500/30",    label: "HR" },
  marketing:   { color: "text-purple-400",  bg: "bg-purple-500",  ring: "ring-purple-500/30",  label: "Marketing" },
  general:     { color: "text-slate-400",   bg: "bg-slate-500",   ring: "ring-slate-500/30",   label: "General" },
};

export default function Chat({ user, onLogout, onGoToAdmin }) {
  const [messages, setMessages] = useState([
    { role: "bot", text: `Hello **${user.username}**! I'm your internal assistant with **${user.role}** access.\n\nAsk me anything related to your department.` },
  ]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const cfg = ROLE_CONFIG[user.role] || ROLE_CONFIG.general;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const question = input.trim();
    if (!question || loading) return;
    const newMessages = [...messages, { role: "user", text: question }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const history = newMessages.slice(1).map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        text: m.text,
      }));
      const res = await sendMessage(question, history);
      setMessages((prev) => [...prev, { role: "bot", text: res.data.answer }]);
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "Something went wrong. Please try again." }]);
    } finally { setLoading(false); }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex h-screen gradient-bg text-white overflow-hidden">

      {/* Sidebar */}
      <div className="w-64 glass border-r border-white/5 flex flex-col py-6 px-4 gap-3 flex-shrink-0">

        {/* Logo */}
        <div className="flex items-center gap-2.5 px-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center font-mono font-bold text-white text-xs glow-blue">
            RS
          </div>
          <span className="text-white font-semibold text-sm tracking-tight">Recreate</span>
        </div>

        {/* User card */}
        <div className={`glass rounded-xl p-4 ring-1 ${cfg.ring}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${cfg.bg} rounded-xl flex items-center justify-center font-bold text-white text-base flex-shrink-0`}>
              {user.username[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white font-semibold text-sm truncate">{user.username}</p>
              <p className={`text-xs font-mono font-bold uppercase tracking-widest ${cfg.color}`}>{cfg.label}</p>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <div className="flex flex-col gap-1 mt-2">
          <div className="flex items-center gap-2.5 px-3 py-2.5 bg-white/5 rounded-xl">
            <span className="text-base">💬</span>
            <span className="text-white text-sm font-medium">Chat</span>
          </div>

          {onGoToAdmin && (
            <button
              onClick={onGoToAdmin}
              className="flex items-center gap-2.5 px-3 py-2.5 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm"
            >
              <span className="text-base">⚙️</span>
              <span className="font-medium">Admin Panel</span>
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="mt-auto glass rounded-xl p-3">
          <p className="text-white/30 text-xs font-mono mb-2 uppercase tracking-wider">Session</p>
          <p className="text-white/60 text-xs">{messages.length - 1} messages</p>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3 py-2.5 text-white/30 hover:text-red-400 hover:bg-red-500/5 rounded-xl transition-all text-sm border border-white/5 hover:border-red-500/20"
        >
          <span>→</span>
          <span className="font-medium">Sign Out</span>
        </button>
      </div>

      {/* Chat area */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* Header */}
        <div className="glass border-b border-white/5 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-white font-semibold text-base">Internal Assistant</h1>
            <p className="text-white/30 text-xs font-mono mt-0.5">RAG · Role-based · Secure</p>
          </div>
          <div className={`flex items-center gap-2 glass rounded-full px-3 py-1.5 ring-1 ${cfg.ring}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${cfg.bg} animate-pulse`} />
            <span className={`text-xs font-mono font-bold uppercase tracking-wider ${cfg.color}`}>{user.role}</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5 grid-pattern">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 items-start msg-anim ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              style={{ maxWidth: "78%", alignSelf: msg.role === "user" ? "flex-end" : "flex-start" }}>

              {msg.role === "bot" && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center font-mono font-bold text-white text-xs flex-shrink-0 glow-blue mt-0.5">
                  RS
                </div>
              )}

              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600/80 text-white rounded-tr-sm backdrop-blur-sm"
                  : "glass text-white/85 rounded-tl-sm"
              }`}>
                {msg.role === "user" ? msg.text : (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                      strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                      ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1 text-white/80">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1 text-white/80">{children}</ol>,
                      li: ({ children }) => <li>{children}</li>,
                      h1: ({ children }) => <h1 className="text-base font-bold text-white mb-2">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-sm font-bold text-white mb-1">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-sm font-semibold text-white mb-1">{children}</h3>,
                      code: ({ children }) => <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs text-blue-300 font-mono">{children}</code>,
                      table: ({ children }) => (
                        <div className="overflow-x-auto my-3 rounded-xl border border-white/10">
                          <table className="w-full text-xs">{children}</table>
                        </div>
                      ),
                      thead: ({ children }) => <thead className="bg-white/5">{children}</thead>,
                      tbody: ({ children }) => <tbody>{children}</tbody>,
                      tr: ({ children }) => <tr className="border-t border-white/8 hover:bg-white/3 transition-colors">{children}</tr>,
                      th: ({ children }) => <th className="px-4 py-2.5 text-left text-white font-semibold font-mono uppercase tracking-wider whitespace-nowrap">{children}</th>,
                      td: ({ children }) => <td className="px-4 py-2.5 text-white/70 whitespace-nowrap">{children}</td>,
                    }}
                  >{msg.text}</ReactMarkdown>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex gap-3 items-start msg-anim" style={{ maxWidth: "78%" }}>
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center font-mono font-bold text-white text-xs flex-shrink-0 glow-blue">
                RS
              </div>
              <div className="glass px-5 py-4 rounded-2xl rounded-tl-sm flex gap-2 items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white/50 dot-1" />
                <div className="w-1.5 h-1.5 rounded-full bg-white/50 dot-2" />
                <div className="w-1.5 h-1.5 rounded-full bg-white/50 dot-3" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="glass border-t border-white/5 px-6 py-4 flex gap-3 items-end flex-shrink-0">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={`Ask anything about ${user.role}...`}
              rows={1}
              className="w-full bg-white/5 border border-white/8 hover:border-white/15 focus:border-blue-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none resize-none transition-all duration-200 leading-relaxed"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-semibold px-5 py-3 rounded-xl text-sm transition-all duration-200 glow-blue whitespace-nowrap flex items-center gap-2"
          >
            Send <span className="text-xs opacity-60 font-mono">↵</span>
          </button>
        </div>
      </div>
    </div>
  );
}