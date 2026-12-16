"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";

export default function ReportPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const f = new FormData(e.currentTarget);
    try {
      await apiFetch("/incidents/", { method: "POST", body: JSON.stringify({ type: f.get("type"), location: f.get("location"), incident_time: new Date(String(f.get("incident_time"))).toISOString(), description: f.get("description") }) });
      setDone(true); e.currentTarget.reset();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to submit report."); }
    finally { setBusy(false); }
  }

  return (
    <main className="shell section">
      <Link href="/" className="back-link">← Back to incident reports</Link>
      <div style={{ marginBottom: 32 }}>
        <div className="eyebrow">Community reporting</div>
        <h1 style={{ font: "800 38px 'Syne', sans-serif", letterSpacing: "-1px", margin: "12px 0 10px" }}>Submit an incident report</h1>
        <p style={{ color: "var(--muted)", fontSize: 15, maxWidth: 560 }}>Provide accurate information. You may submit without signing in — your identity will not be displayed publicly.</p>
      </div>

      {done ? (
        <div className="panel" style={{ textAlign: "center", padding: "48px 32px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
          <h2 style={{ font: "800 22px 'Syne', sans-serif", marginBottom: 10 }}>Report submitted!</h2>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>Thank you for helping keep your community safe. Your report has been received.</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="button secondary" onClick={() => setDone(false)}>Submit another</button>
            <Link href="/" className="button">View all reports</Link>
          </div>
        </div>
      ) : (
        <div className="panel">
          <form className="formgrid" onSubmit={submit}>
            <div className="field">
              <label>Incident type</label>
              <select className="input" name="type" required>
                <option value="">Select a type…</option>
                {["Theft", "Suspicious Activity", "Vandalism", "Assault", "Noise", "Traffic", "Other"].map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Location / neighbourhood</label>
              <input className="input" name="location" placeholder="e.g. Kigali, Nyamirambo" required maxLength={180} />
            </div>
            <div className="field">
              <label>When did it happen?</label>
              <input className="input" name="incident_time" type="datetime-local" required />
            </div>
            <div className="field">
              <label>Additional details <span>(optional)</span></label>
              <textarea className="input" name="description" rows={4} maxLength={2000} placeholder="Describe what was observed. Avoid speculation." />
            </div>
            {error && <div className="notice">⚠️ {error}</div>}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <p style={{ fontSize: 12, color: "var(--muted)", maxWidth: 380 }}>By submitting, you confirm that the information is accurate to the best of your knowledge.</p>
              <button className="button" disabled={busy}>{busy ? "Submitting…" : "Submit report"}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
