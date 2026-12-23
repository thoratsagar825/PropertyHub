import React, { useEffect, useState, useCallback } from "react";
import {
  getAllUsers,
  deleteUser,
  getAdminProperties,
  getAdminLand,
  approveProperty,
  rejectProperty,
  adminDeleteProperty,
  getReports,
} from "../api/propertyApi";
import { formatPrice, formatPropertyType, formatDate } from "../utils/format";

const TABS = ["Overview", "Properties", "Land Listings", "Users"];

export default function AdminDashboard() {
  const [tab, setTab] = useState("Overview");
  const [report, setReport] = useState(null);
  const [properties, setProperties] = useState([]);
  const [land, setLand] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([getReports(), getAdminProperties(), getAdminLand(), getAllUsers()])
      .then(([r, p, l, u]) => {
        setReport(r.data);
        setProperties(p.data);
        setLand(l.data);
        setUsers(u.data);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(loadAll, [loadAll]);

  const handleApprove = async (id) => { await approveProperty(id); loadAll(); };
  const handleReject = async (id) => { await rejectProperty(id); loadAll(); };
  const handleDeleteProperty = async (id) => {
    if (!window.confirm("Delete this listing permanently?")) return;
    await adminDeleteProperty(id);
    loadAll();
  };
  const handleDeleteUser = async (id) => {
    if (!window.confirm("Delete this user and all their listings?")) return;
    await deleteUser(id);
    loadAll();
  };

  const renderPropertyTable = (rows) => (
    <table className="data-table">
      <thead>
        <tr><th>Title</th><th>Type</th><th>Price</th><th>Seller</th><th>Status</th><th>Actions</th></tr>
      </thead>
      <tbody>
        {rows.map((p) => (
          <tr key={p.id}>
            <td>{p.title}</td>
            <td>{formatPropertyType(p.propertyType)}</td>
            <td>{formatPrice(p.price)}</td>
            <td>{p.sellerName}</td>
            <td>
              <span className={`status-badge status-${p.propertyStatus}`} style={{ position: "static" }}>
                {p.propertyStatus}
              </span>
            </td>
            <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {p.propertyStatus !== "APPROVED" && (
                <button className="btn btn-outline btn-sm" onClick={() => handleApprove(p.id)}>Approve</button>
              )}
              {p.propertyStatus !== "REJECTED" && (
                <button className="btn btn-ghost btn-sm" onClick={() => handleReject(p.id)}>Reject</button>
              )}
              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProperty(p.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="page">
      <div className="container">
        <div className="dash-header">
          <div>
            <div className="eyebrow">Admin</div>
            <h2>Platform Overview</h2>
          </div>
        </div>

        <div className="tabs">
          {TABS.map((t) => (
            <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-text">Loading admin data…</div>
        ) : (
          <>
            {tab === "Overview" && report && (
              <>
                <div className="stat-row">
                  <div className="stat-card">
                    <div className="stat-num">{report.totalUsers}</div>
                    <div className="stat-label">Total Users</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{report.totalProperties}</div>
                    <div className="stat-label">Total Listings</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{report.pendingProperties}</div>
                    <div className="stat-label">Pending Review</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{report.approvedProperties}</div>
                    <div className="stat-label">Approved</div>
                  </div>
                </div>
                <div className="stat-row" style={{ gridTemplateColumns: "repeat(2, 1fr)", maxWidth: 400 }}>
                  <div className="stat-card">
                    <div className="stat-num">{report.rejectedProperties}</div>
                    <div className="stat-label">Rejected</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{report.soldProperties}</div>
                    <div className="stat-label">Sold</div>
                  </div>
                </div>

                <h3 style={{ marginTop: 32 }}>Listings Awaiting Review</h3>
                {properties.filter((p) => p.propertyStatus === "PENDING").length === 0 ? (
                  <div className="empty-state"><h3>All caught up</h3><p>No listings are waiting for review.</p></div>
                ) : (
                  renderPropertyTable(properties.filter((p) => p.propertyStatus === "PENDING"))
                )}
              </>
            )}

            {tab === "Properties" && (
              properties.length === 0
                ? <div className="empty-state"><h3>No properties listed yet</h3></div>
                : renderPropertyTable(properties)
            )}

            {tab === "Land Listings" && (
              land.length === 0
                ? <div className="empty-state"><h3>No land listings yet</h3></div>
                : renderPropertyTable(land)
            )}

            {tab === "Users" && (
              users.length === 0 ? <div className="empty-state"><h3>No users yet</h3></div> : (
                <table className="data-table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                        <td>{formatDate(u.createdAt)}</td>
                        <td>
                          {u.role !== "ADMIN" && (
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u.id)}>Delete</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
