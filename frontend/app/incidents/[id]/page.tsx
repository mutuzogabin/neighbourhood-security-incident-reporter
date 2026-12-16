"use client";
import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import { supabase } from "../../../lib/supabase";
type Incident = { id: number; type: string; location: string; incident_time: string; description: string; status: string; created_at: string };

export default function DetailPage() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<Incident | null>(null);
  const [error, setError] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch(`/incidents/${params.id}/`).then(setItem).catch(e => setError(e.message));
    supabase.auth.getUser().then(({ data }) => setRole(data.user?.app_metadata?.role || ""));
  }, [params.id]);

  async function update(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    const f = new FormData(e.currentTarget);
    try {
      const updated = await apiFetch(`/incidents/${params.id}/status/`, { method: "PATCH", body: JSON.stringify({ status: f.get("status") }) });
      setItem(updated); setMessage("Status updated successfully.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Update failed."); }
    finally { setBusy(false); }
  }

  if (error) return (
    <main className="shell section">
      <Link href="/" className="back-link">← All reports</Link>
      <div className="notice">⚠️ {error}</div>
    </main>
  );

  if (!item) return (
    <main className="shell section">
      <div className="skeleton" style={{ height: 32, width: 120, marginBottom: 24 }} />
      <div className="skeleton" style={{ height: 280, borderRadius: 14 }} />
    </main>
  );

  return (
    <main className="shell section">
      <Link href="/" className="back-link">← All reports</Link>
      <article className="panel" style={{ maxWidth: 760 }}>
        <div className="detail-header">
          <div className="detail-pills">
            <span className="pill">{item.type}</span>
            <span className={`pill ${item.status}`}>{item.status}</span>
          </div>
        </div>
        <h1 style={{ font: "800 30px 'Syne', sans-serif", letterSpacing: "-0.5px", marginBottom: 8 }}>{item.location}</h1>
        <div className="detail-meta">
          <div className="detail-meta-item"><strong>Incident time</strong>{new Date(item.incident_time).toLocaleString()}</div>
          <div className="detail-meta-item"><strong>Reported on</strong>{new Date(item.created_at).toLocaleString()}</div>
          <div className="detail-meta-item"><strong>Report ID</strong>#{item.id}</div>
        </div>
        <p className="detail-body">{item.description || "No additional details were provided."}</p>

        {role === "leader" && (
          <div className="leader-box">
            <h4>⚡ Leader controls</h4>
            <form className="formgrid" onSubmit={update}>
              <div className="field">
                <label>Update status</label>
                <select className="input" name="status" defaultValue={item.status}>
                  {["pending", "investigating", "resolved", "dismissed"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <button className="button" disabled={busy} style={{ width: "fit-content" }}>{busy ? "Saving…" : "Save status"}</button>
            </form>
          </div>
        )}
        {message && <div className={`notice${message.includes("successfully") ? " success" : ""}`} style={{ marginTop: 16 }}>{message}</div>}
      </article>
    </main>
  );
}
