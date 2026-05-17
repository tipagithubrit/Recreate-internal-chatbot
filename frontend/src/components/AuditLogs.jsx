import { useState, useEffect } from "react";
import { getAuditLogs } from "../api";

const TYPE_STYLE = {
  chat:  "text-blue-400 bg-blue-500/10 ring-blue-500/20",
  login: "text-emerald-400 bg-emerald-500/10 ring-emerald-500/20",
};

export default function AuditLogs() {
  const [logs, setLogs]       = useState([]);
  const [filter, setFilter]   = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAuditLogs()
      .then((res) => setLogs(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === "all" ? logs : logs.filter((l) => l.type === filter);

  return (
    <div className="flex flex-col gap-4 max-w-5xl">

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Logs",    value: logs.length,                                  color: "text-white" },
          { label: "Chat Queries",  value: logs.filter((l) => l.type === "chat").length,  color: "text-blue-400" },
          { label: "Login Events",  value: logs.filter((l) => l.type === "login").length, color: "text-emerald-400" },
        ].map((s) => (
          <div key={s.label} className="glass rounded-2xl p-4">
            <p className="text-white/30 text-xs font-mono uppercase tracking-wider mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {["all", "chat", "login"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-xl text-xs font-mono uppercase tracking-wider transition-all ${
              filter === f ? "bg-blue-600 text-white" : "glass text-white/40 hover:text-white"
            }`}>
            {f}
          </button>
        ))}
      </div>

      {/* Logs table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <p className="text-white font-semibold text-sm">Audit Logs</p>
          <span className="text-white/30 text-xs font-mono">{filtered.length} records</span>
        </div>

        {loading ? (
          <div className="px-5 py-8 text-center text-white/30 text-sm font-mono">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-8 text-center text-white/30 text-sm font-mono">No logs found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/5">
                  {["Time", "Type", "User", "Role", "Details"].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-white/30 font-mono uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((log, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-5 py-3 text-white/40 font-mono whitespace-nowrap">{log.timestamp}</td>
                    <td className="px-5 py-3">
                      <span className={`font-mono font-bold px-2 py-0.5 rounded-lg ring-1 uppercase ${TYPE_STYLE[log.type]}`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-white font-mono">{log.username}</td>
                    <td className="px-5 py-3 text-white/50 font-mono">{log.role || "—"}</td>
                    <td className="px-5 py-3 text-white/50 max-w-xs truncate">
                      {log.type === "chat"
                        ? log.question
                        : log.success ? "✓ Login successful" : "✗ Login failed"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}