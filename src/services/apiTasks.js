// src/services/apiTasks.js

// Safe base URL + join helper (evita //)
const RAW = import.meta.env.VITE_API_BASE || "";
const BASE = RAW.replace(/\/+$/, ""); // quita slashes al final
const join = (path) => `${BASE}/${String(path).replace(/^\/+/, "")}`; // quita slashes al inicio

// 👉 Helper para obtener headers con token de autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  if (!token) throw new Error("No hay token de autenticación");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// 📥 Obtener todas las tareas
export const fetchTasksApi = async () => {
  const res = await fetch(join("tasks"), { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Error al obtener las tareas");
  return await res.json();
};

// ➕ Crear tarea
export const createTaskApi = async (text) => {
  const res = await fetch(join("tasks"), {
    method: "POST",
    headers: getAuthHeaders(),
    // Mandamos ambos campos por compatibilidad con tu backend
    body: JSON.stringify({ text, description: text }),
  });
  if (!res.ok) throw new Error("Error al crear la tarea");
  return await res.json();
};

// 🗑️ Eliminar tarea
export const deleteTaskApi = async (id) => {
  const res = await fetch(join(`tasks/${id}`), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Error al eliminar la tarea");
  return true;
};

// 🔄 Actualizar tarea (toggle o edición)
export const toggleTaskApi = async (id, completed) => {
  const res = await fetch(join(`tasks/${id}`), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ completed }),
  });
  if (!res.ok) throw new Error("Error al actualizar la tarea");
  return await res.json();
};

// 🔁 Alias para compatibilidad con el hook useTasks
export { createTaskApi as addTaskApi, deleteTaskApi as removeTaskApi };
