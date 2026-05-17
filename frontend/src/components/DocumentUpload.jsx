import { useState } from "react";
import { uploadDocument } from "../api";

const ROLES = ["engineering", "finance", "hr", "marketing", "general"];
const FILE_TYPES = [
  { ext: "PDF",      icon: "📕", desc: "Extracts text from pages" },
  { ext: "DOCX",     icon: "📘", desc: "Reads Word document" },
  { ext: "TXT / MD", icon: "📄", desc: "Plain text, direct read" },
  { ext: "XLSX/CSV", icon: "📊", desc: "Converts rows to text" },
];

export default function DocumentUpload() {
  const [file, setFile]       = useState(null);
  const [role, setRole]       = useState("finance");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError]     = useState("");
  const [dragging, setDragging] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const res = await uploadDocument(file, role);
      setMessage(res.data.message);
      setFile(null);
    } catch (err) { setError(err.response?.data?.detail || "Upload failed"); }
    finally { setLoading(false); }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  return (
    <div className="flex flex-col gap-5 max-w-2xl">

      {message && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl font-mono">
          ✓ {message}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl font-mono">
          ⚠ {error}
        </div>
      )}

      <div className="glass rounded-2xl p-5">
        <p className="text-white font-semibold text-sm mb-1">Upload Document</p>
        <p className="text-white/30 text-xs font-mono mb-5">File will be chunked, embedded and stored in ChromaDB</p>

        <form onSubmit={handleUpload} className="flex flex-col gap-4">

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById("fileInput").click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
              dragging ? "border-blue-500/60 bg-blue-500/5" : "border-white/10 hover:border-white/20 hover:bg-white/2"
            }`}
          >
            <input id="fileInput" type="file" accept=".pdf,.docx,.txt,.md,.xlsx,.xls,.csv"
              onChange={(e) => setFile(e.target.files[0])} className="hidden" />
            {file ? (
              <div className="flex flex-col items-center gap-2">
                <div className="text-3xl">📎</div>
                <p className="text-white font-medium text-sm font-mono">{file.name}</p>
                <p className="text-white/30 text-xs">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="text-3xl opacity-40">⬆</div>
                <p className="text-white/60 text-sm font-medium">Drop file here or click to browse</p>
                <p className="text-white/20 text-xs font-mono">PDF · DOCX · TXT · XLSX · CSV</p>
              </div>
            )}
          </div>

          {/* Role selector */}
          <div className="flex flex-col gap-2">
            <label className="text-white/30 text-xs font-mono uppercase tracking-widest">Assign to Department</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}
              className="bg-white/5 border border-white/8 hover:border-white/15 focus:border-blue-500/50 rounded-xl px-4 py-3 text-white text-sm outline-none transition-all">
              {ROLES.map((r) => <option key={r} value={r} className="bg-gray-900">{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>

          <button type="submit" disabled={!file || loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl text-sm transition-all glow-blue">
            {loading ? "Uploading & Ingesting..." : "Upload Document"}
          </button>
        </form>
      </div>

      {/* File types */}
      <div className="glass rounded-2xl p-5">
        <p className="text-white font-semibold text-sm mb-4">Supported Formats</p>
        <div className="grid grid-cols-2 gap-2">
          {FILE_TYPES.map((f) => (
            <div key={f.ext} className="bg-white/3 rounded-xl p-3 flex items-center gap-3">
              <span className="text-xl">{f.icon}</span>
              <div>
                <p className="text-white/80 text-xs font-mono font-bold">{f.ext}</p>
                <p className="text-white/30 text-xs">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}