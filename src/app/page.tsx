"use client";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
type Role = "Creator" | "Reviewer";
type Status = "Draft" | "Submitted" | "Approved" | "Rejected" | "Cancelled";
type Action = "submit" | "approve" | "reject" | "cancel";
type Item = {
  id: string;
  title: string;
  description: string;
  status: Status;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};
const statuses = [
  "All",
  "Draft",
  "Submitted",
  "Approved",
  "Rejected",
  "Cancelled",
];
export default function Home() {
  const [role, setRole] = useState<Role>("Creator"),
    [userId, setUserId] = useState("alex"),
    [items, setItems] = useState<Item[]>([]),
    [filter, setFilter] = useState("All"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const headers = useMemo(() => ({
    "Content-Type": "application/json",
    "x-user-id": userId,
    "x-user-role": role,
  }), [role, userId]);
  const load = useCallback(async () => {
    const res = await fetch("/api/requests", { headers });
    const data = await res.json();
    if (res.ok) {
      setItems(data.requests);
      setError("");
    } else setError(data.error);
  }, [headers]);
  useEffect(() => {
    void load();
  }, [load]);
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    setBusy(true);
    setError("");
    const form = new FormData(formElement);
    const res = await fetch("/api/requests", {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    formElement.reset();
    void load();
  }
  async function act(id: string, action: Action) {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    void load();
  }
  const shown = items.filter(
    (item) => filter === "All" || item.status === filter,
  );
  const counts = statuses
    .slice(1)
    .map((status) => ({
      status,
      count: items.filter((item) => item.status === status).length,
    }));
  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#">
          <span className="brand-icon">R</span> Request Desk
        </a>
        <p className="nav-label">WORKSPACE</p>
        <a className="nav-item active" href="#requests">
          <span>▦</span> Requests <b>{items.length}</b>
        </a>
        <div className="side-bottom">
          <div className="avatar">{userId.slice(0, 1).toUpperCase()}</div>
          <div>
            <strong>{userId}</strong>
            <small>{role}</small>
          </div>
          <span className="online" />
        </div>
      </aside>
      <section className="main">
        <header className="topbar">
          <div className="crumb">
            Workspace <span>/</span> Requests
          </div>
          <div className="identity">
            <label htmlFor="person">Viewing as</label>
            <input
              id="person"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              aria-label="User ID"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              aria-label="Role"
            >
              <option>Creator</option>
              <option>Reviewer</option>
            </select>
          </div>
        </header>
        <div className="content">
          <div className="heading">
            <div>
              <p className="eyebrow">REQUEST MANAGEMENT</p>
              <h1>Requests</h1>
              <p className="subheading">
                Create, track, and review requests in one place.
              </p>
            </div>
            <span className="live">
              <i /> Live workspace
            </span>
          </div>
          <div className="stats">
            {counts.map(({ status, count }) => (
              <button
                key={status}
                className={`stat ${filter === status ? "selected" : ""}`}
                onClick={() => setFilter(filter === status ? "All" : status)}
              >
                <span className={`dot ${status.toLowerCase()}`} />
                <span>{status}</span>
                <strong>{count}</strong>
              </button>
            ))}
          </div>
          {role === "Creator" && (
            <form className="create-card" onSubmit={create}>
              <div className="card-title">
                <span className="plus">＋</span>
                <div>
                  <h2>New request</h2>
                  <p>Start a request as a draft, then submit it for review.</p>
                </div>
              </div>
              <div className="form-grid">
                <label>
                  Title
                  <input
                    name="title"
                    maxLength={120}
                    placeholder="e.g. Purchase new equipment"
                    required
                  />
                </label>
                <label className="description">
                  Description
                  <textarea
                    name="description"
                    maxLength={5000}
                    placeholder="Share the details reviewers need..."
                    rows={3}
                    required
                  />
                </label>
              </div>
              <div className="form-footer">
                <span>Saved as a draft · Submit it when it is ready for review</span>
                <button className="primary" disabled={busy}>
                  ＋ Create draft
                </button>
              </div>
            </form>
          )}
          <div className="list-head" id="requests">
            <div>
              <h2>{role === "Reviewer" ? "Review queue" : "Your requests"}</h2>
              <p>
                {role === "Reviewer"
                  ? "Requests from all creators"
                  : "Requests you have created"}
              </p>
            </div>
            <div className="filters">
              {statuses.map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={
                    filter === status ? "filter active-filter" : "filter"
                  }
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          <div className="request-list">
            {shown.map((item) => (
              <article className="request" key={item.id}>
                <div className="request-mark">
                  {item.title.slice(0, 1).toUpperCase()}
                </div>
                <div className="request-body">
                  <div className="request-title">
                    <h3>{item.title}</h3>
                    <span className={`badge ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </div>
                  <p>{item.description}</p>
                  <div className="meta">
                    <span>#{item.id.slice(0, 8)}</span>
                    <span>·</span>
                    <span>By {item.createdBy}</span>
                    <span>·</span>
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="actions">
                  {role === "Creator" && item.status === "Draft" && (
                    <button
                      onClick={() => act(item.id, "submit")}
                      disabled={busy}
                      className="action primary small"
                    >
                      Submit
                    </button>
                  )}
                  {role === "Reviewer" && item.status === "Submitted" && (
                    <>
                      <button
                        onClick={() => act(item.id, "approve")}
                        disabled={busy}
                        className="action approve"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => act(item.id, "reject")}
                        disabled={busy}
                        className="action reject"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {role === "Creator" &&
                    ["Draft", "Submitted", "Rejected"].includes(
                      item.status,
                    ) && (
                      <button
                        onClick={() => act(item.id, "cancel")}
                        disabled={busy}
                        className="action cancel"
                      >
                        Cancel
                      </button>
                    )}
                </div>
              </article>
            ))}
            {shown.length === 0 && (
              <div className="empty">
                <div>▧</div>
                <h3>
                  {filter === "All"
                    ? "Nothing here yet"
                    : `No ${filter.toLowerCase()} requests`}
                </h3>
                <p>
                  {role === "Creator"
                    ? "Create your first request above to get started."
                    : "Submitted requests will appear here for review."}
                </p>
              </div>
            )}
          </div>
          <footer>
            Request Desk <span>·</span> Local demo workspace
          </footer>
        </div>
      </section>
    </main>
  );
}
