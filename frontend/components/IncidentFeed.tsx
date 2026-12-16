"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../lib/api";
type Incident = { id: number; type: string; location: string; incident_time: string; description: string; status: string };

export default function IncidentFeed() {
  const [items, setItems] = useState<Incident[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let live = true;
    setLoading(true); setError("");
    const params = new URLSearchParams();
    if (filter) params.set("type", filter);
    params.set("page", String(page));
    apiFetch(`/incidents/?${params}`)
      .then(d => { if (live) { setItems(d.results || []); setTotalPages(d.total_pages || 1); setTotal(d.count || 0); } })
      .catch(e => { if (live) setError(e.message); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [filter, page]);

  function changeFilter(f: string) { setFilter(f); setPage(1); }

  return (
    <>
      <div className="toolbar">
        <select aria-label="Filter incident type" value={filter} onChange={e => changeFilter(e.target.value)}>
          <option value="">All incident types</option>
          {["Theft", "Suspicious Activity", "Vandalism", "Assault", "Noise", "Traffic", "Other"].map(x => <option key={x}>{x}</option>)}
        </select>
        {!loading && !error && <span style={{ fontSize: 13, color: "var(--muted)", marginLeft: 4 }}>{total} report{total !== 1 ? "s" : ""}</span>}
        <Link className="button" href="/report" style={{ marginLeft: "auto" }}>+ Report an incident</Link>
      </div>

      {loading ? (
        <div className="grid">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton skeleton-card" />)}
        </div>
      ) : error ? (
        <div className="notice">⚠️ {error} — check that Django is running and Supabase is configured.</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No reports found</h3>
          <p>No incidents match this filter. Try a different type or be the first to report.</p>
        </div>
      ) : (
        <>
          <div className="grid">
            {items.map(item => (
              <Link className="incident" href={`/incidents/${item.id}`} key={item.id}>
                <div className="incidenttop">
                  <span className="pill">{item.type}</span>
                  <span className={`pill ${item.status}`}>{item.status}</span>
                </div>
                <h3>{item.location}</h3>
                <p>{item.description || "No additional details were provided."}</p>
                <div className="meta">{new Date(item.incident_time).toLocaleString()}</div>
              </Link>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="button secondary small" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
              <span>Page {page} of {totalPages}</span>
              <button className="button secondary small" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
