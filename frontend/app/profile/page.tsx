"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import type { User } from "@supabase/supabase-js";

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) { router.push("/login"); return; }
      setUser(data.session.user);
      setEmail(data.session.user.email ?? "");
    });
  }, [router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMessage(""); setError("");
    if (password && password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    const updates: { email?: string; password?: string } = {};
    if (email !== user?.email) updates.email = email;
    if (password) updates.password = password;
    if (!Object.keys(updates).length) { setError("No changes to save."); setBusy(false); return; }
    const { error: err } = await supabase.auth.updateUser(updates);
    if (err) setError(err.message);
    else setMessage("Profile updated successfully." + (updates.email ? " Check your new email for a confirmation link." : ""));
    setPassword(""); setConfirm("");
    setBusy(false);
  }

  if (!user) return null;

  return (
    <main className="shell section">
      <div className="hero" style={{ paddingTop: 20 }}>
        <div className="eyebrow">Account</div>
        <h1 style={{ fontSize: 36 }}>Your profile</h1>
        <p>Update your email address or password below.</p>
      </div>
      <div className="panel">
        <form className="formgrid" onSubmit={submit}>
          <div className="field">
            <label>Email address</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>New password <span style={{ fontWeight: 400, color: "#7a8580" }}>(leave blank to keep current)</span></label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} placeholder="••••••••" />
          </div>
          <div className="field">
            <label>Confirm new password</label>
            <input className="input" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} minLength={6} placeholder="••••••••" />
          </div>
          {error && <div className="notice">{error}</div>}
          {message && <div className="notice success">{message}</div>}
          <button className="button" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
        </form>
      </div>
    </main>
  );
}
