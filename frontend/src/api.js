import axios from "axios";

const api = axios.create({ baseURL: "http://127.0.0.1:8000" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const login = (username, password) =>
  api.post("/login", { username, password });

// Chat
export const sendMessage = (question, history = []) =>
  api.post("/chat", { question, history });

// Admin - users
export const getUsers = () => api.get("/admin/users");
export const createUser = (username, password, role) =>
  api.post("/admin/create-user", { username, password, role });
export const updateRole = (username, role) =>
  api.put("/admin/update-role", { username, role });
export const deleteUser = (username) =>
  api.delete(`/admin/delete-user/${username}`);

// Admin - documents
export const uploadDocument = (file, role) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("role", role);
  return api.post("/admin/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export default api;

// Admin - logs
export const getAuditLogs = () => api.get("/admin/logs");