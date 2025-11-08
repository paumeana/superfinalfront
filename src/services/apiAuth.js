// src/services/apiAuth.js
const RAW = import.meta.env.VITE_API_BASE || "";
const BASE = RAW.replace(/\/+$/, "");                           // quita / finales
const join = (p) => `${BASE}/${String(p).replace(/^\/+/, "")}`; // quita / iniciales

async function tryEndpoints(paths, options) {
  let lastErr = null;
  for (const p of paths) {
    try {
      const res = await fetch(join(p), options);
      if (res.ok) {
        // puede venir json o texto
        const text = await res.text();
        try { return JSON.parse(text); } catch { return text; }
      } else {
        const body = await res.text().catch(() => "");
        lastErr = new Error(`HTTP ${res.status} ${res.statusText}${body ? " — " + body : ""}`);
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("No se pudo contactar al servidor");
}

// 📝 Registrar usuario (autodetecta prefijo: auth/* o api/auth/*)
export async function registerApi(email, password) {
  const opts = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  };
  const paths = ["auth/register", "api/auth/register", "users/register"];
  return await tryEndpoints(paths, opts);
}

// 🔑 Login (autodetecta prefijo)
export async function loginApi(email, password) {
  const opts = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  };
  const paths = ["auth/login", "api/auth/login", "users/login"];
  const data = await tryEndpoints(paths, opts);
  // si vino texto plano, no rompe
  return typeof data === "string" ? { token: data } : data;
}
