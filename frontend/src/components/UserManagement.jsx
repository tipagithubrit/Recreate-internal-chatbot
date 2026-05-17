import { useState, useEffect } from "react";
import { getUsers, createUser, updateRole, deleteUser } from "../api";

const ROLES = ["engineering", "finance", "hr", "marketing", "general", "admin"];
const ROLE_COLORS = {
  admin: "text-amber-400 bg-amber-500/10 ring-amber-500/20",
  engineering: "text-blue-400 bg-blue-500/10 ring-blue-500/20",
  finance: "text-emerald-400 bg-emerald-500/10 ring-emerald-500/20",
  hr: "text-pink-400 bg-pink-500/10 ring-pink-500/20",
  marketing: "text-purple-400 bg-purple-500/10 ring-purple-500/20",
  general: "text-slate-400 bg-slate-500/10 ring-slate-500/20",
};

export default function UserManagement() {
  const [users, setUsers]     = useState([]);
  const [form, setForm]       = useState({ username: "", password: "", role: "finance" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError]     = useState("");

  const fetchUsers = async () => {
    try { const res = await getUsers(); setUsers(res.data); }
    catch { setError("Failed to load users"); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage(""); setError("");
    try {
      await createUser(form.username, form.password, form.role);
      setMessage(`User '${form.username}' created successfully`);
      setForm({ username: "", password: "", role: "finance" });
      fetchUsers();
    } catch (err) { setError(err.response?.data?.detail || "Failed to create user"); }
    finally { setLoading(false); }
  };

  const handleRoleChange = async (username, role) => {
    try { await updateRole(username, role); setMessage(`Role updated for '${username}'`); fetchUsers(); }
    catch { setError("Failed to update role"); }
  };

  const handleDelete = async (username) => {
    if (!confirm(`Delete user '${username}'?`)) return;
    try { await deleteUser(username); setMessage(`'${username}' deleted`); fetchUsers(); }
    catch { setError("Failed to delete user"); }
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl">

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

      {/* Create user */}
      <div className="glass rounded-2xl p-5">
        <p className="text-white font-semibold text-sm mb-4">Add New User</p>
        <form onSubmit={handleCreate} className="flex flex-wrap gap-3">
          <input
            type="text" placeholder="username" value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })} required
            className="bg-white/5 border border-white/8 hover:border-white/15 focus:border-blue-500/50 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 outline-none transition-all font-mono flex-1 min-w-36"
          />
          <input
            type="password" placeholder="password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required
            className="bg-white/5 border border-white/8 hover:border-white/15 focus:border-blue-500/50 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 outline-none transition-all font-mono flex-1 min-w-36"
          />
          <select
            value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="bg-white/5 border border-white/8 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-blue-500/50 transition-all"
          >
            {ROLES.map((r) => <option key={r} value={r} className="bg-gray-900">{r}</option>)}
          </select>
          <button type="submit" disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all glow-blue">
            {loading ? "Creating..." : "Create User"}
          </button>
        </form>
      </div>

      {/* Users table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <p className="text-white font-semibold text-sm">All Users</p>
          <span className="text-white/30 text-xs font-mono">{users.length} total</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              <th className="text-left px-5 py-3 text-white/30 text-xs font-mono uppercase tracking-wider">User</th>
              <th className="text-left px-5 py-3 text-white/30 text-xs font-mono uppercase tracking-wider">Role</th>
              <th className="text-left px-5 py-3 text-white/30 text-xs font-mono uppercase tracking-wider">Change Role</th>
              <th className="text-left px-5 py-3 text-white/30 text-xs font-mono uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.username} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white text-xs font-bold">
                      {u.username[0].toUpperCase()}
                    </div>
                    <span className="text-white font-medium font-mono text-xs">{u.username}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg ring-1 uppercase tracking-wider ${ROLE_COLORS[u.role] || ROLE_COLORS.general}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <select
                    defaultValue={u.role}
                    onChange={(e) => handleRoleChange(u.username, e.target.value)}
                    disabled={u.username === "admin"}
                    className="bg-white/5 border border-white/8 rounded-lg px-3 py-1.5 text-white text-xs outline-none focus:border-blue-500/50 disabled:opacity-30 transition-all"
                  >
                    {ROLES.map((r) => <option key={r} value={r} className="bg-gray-900">{r}</option>)}
                  </select>
                </td>
                <td className="px-5 py-3.5">
                  {u.username !== "admin" && (
                    <button onClick={() => handleDelete(u.username)}
                      className="text-white/20 hover:text-red-400 text-xs font-mono transition-colors">
                      delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}