import { useState } from "react";
import UserManagement from "../components/UserManagement";
import DocumentUpload from "../components/DocumentUpload";
import AuditLogs from "../components/AuditLogs";

const TABS = [
  { id: "users",  icon: "👥", label: "Users" },
  { id: "upload", icon: "📄", label: "Documents" },
  { id: "logs",   icon: "📋", label: "Audit Logs" },
];

export default function AdminPanel({ user, onLogout, onGoToChat }) {
  const [activeTab, setActiveTab] = useState("users");

  return (
    <div className="flex h-screen gradient-bg text-white overflow-hidden">

      {/* Sidebar */}
      <div className="w-64 glass border-r border-white/5 flex flex-col py-6 px-4 gap-3 flex-shrink-0">

        <div className="flex items-center gap-2.5 px-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center font-mono font-bold text-white text-xs glow-blue">
            RC
          </div>
          <span className="text-white font-semibold text-sm tracking-tight">Recreate</span>
        </div>

        {/* Admin badge */}
        <div className="glass rounded-xl p-4 ring-1 ring-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center font-bold text-white text-base">
              {user.username[0].toUpperCase()}
            </div>
            <div>
              <p className="text-white font-semibold text-sm">{user.username}</p>
              <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">Admin</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-col gap-1 mt-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/30"
                  : "text-white/40 hover:text-white hover:bg-white/5"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}

          <button
            onClick={onGoToChat}
            className="flex items-center gap-2.5 px-3 py-2.5 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm font-medium"
          >
            <span>💬</span>
            <span>Go to Chat</span>
          </button>
        </div>

        <button
          onClick={onLogout}
          className="mt-auto flex items-center gap-2 px-3 py-2.5 text-white/30 hover:text-red-400 hover:bg-red-500/5 rounded-xl transition-all text-sm border border-white/5 hover:border-red-500/20"
        >
          <span>→</span>
          <span className="font-medium">Sign Out</span>
        </button>
      </div>

      {/* Main */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="glass border-b border-white/5 px-6 py-4 flex-shrink-0">
          <h1 className="text-white font-semibold text-base">
            {activeTab === "users" ? "User Management" : activeTab === "upload" ? "Document Upload" : "Audit Logs"}
          </h1>
          <p className="text-white/30 text-xs font-mono mt-0.5">
            {activeTab === "users" ? "Create, update roles, delete users" : activeTab === "upload" ? "Upload & ingest documents into departments" : "All login and chat activity"}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid-pattern">
          {activeTab === "users" ? <UserManagement /> : activeTab === "upload" ? <DocumentUpload /> : <AuditLogs />}
        </div>
      </div>
    </div>
  );
}