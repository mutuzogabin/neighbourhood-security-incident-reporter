import { supabase } from "./supabase";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
export async function apiFetch(path: string, options: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API}${path}`, { ...options, headers, cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.detail || Object.values(payload).flat().join(" ") || `Request failed (${response.status})`);
  return payload;
}
