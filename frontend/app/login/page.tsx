"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    if (result.error) { setMessage(result.error.message); setBusy(false); return; }
    if (mode === "login") { router.push("/"); }
    else { setMessage("Account created. Check your email if confirmation is enabled."); setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="eyebrow" style={{ marginBottom: 12 }}>{mode === "login" ? "Welcome back" : "Get started"}</div>
        <h1>{mode === "login" ? "Sign in" : "Create an account"}</h1>
        <p>{mode === "login" ? "Sign in to access leader features and track your reports." : "Join the community reporting platform."}</p>
        <form className="formgrid" onSubmit={submit}>
          <div className="field">
            <label>Email address</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} placeholder="••••••••" required />
          </div>
          {message && <div className={`notice${message.includes("created") ? " success" : ""}`}>{message}</div>}
          <button className="button" disabled={busy} style={{ width: "100%", padding: "13px" }}>
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
        <div className="auth-divider">{mode === "login" ? "New here?" : "Already registered?"}</div>
        <button className="button secondary" style={{ width: "100%", marginTop: 12 }} onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>
          {mode === "login" ? "Create an account" : "Sign in instead"}
        </button>
      </div>
    </div>
  );
}
