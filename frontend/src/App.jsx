import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Chat from "./pages/Chat";
import AdminPanel from "./pages/AdminPanel";

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("chat"); // "chat" or "admin"

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");
    if (token && role && username) {
      setUser({ username, role });
      if (role === "admin") setView("admin");
    }
  }, []);

  const handleLogin = (data) => {
    const username = localStorage.getItem("username");
    setUser({ username, role: data.role });
    setView(data.role === "admin" ? "admin" : "chat");
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setView("chat");
  };

  if (!user) return <Login onLogin={handleLogin} />;

  if (user.role === "admin" && view === "admin") {
    return (
      <AdminPanel
        user={user}
        onLogout={handleLogout}
        onGoToChat={() => setView("chat")}
      />
    );
  }

  return (
    <Chat
      user={user}
      onLogout={handleLogout}
      onGoToAdmin={user.role === "admin" ? () => setView("admin") : null}
    />
  );
}