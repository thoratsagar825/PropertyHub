import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyProperties, getSellerEnquiries } from "../api/propertyApi";
import { useAuth } from "../context/AuthContext";
import { formatPrice, formatPropertyType } from "../utils/format";

export default function SellerDashboard() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMyProperties(), getSellerEnquiries()])
      .then(([propRes, eqRes]) => {
        setProperties(propRes.data);
        setEnquiries(eqRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const approved = properties.filter((p) => p.propertyStatus === "APPROVED").length;
  const pending = properties.filter((p) => p.propertyStatus === "PENDING").length;
  const sold = properties.filter((p) => p.propertyStatus === "SOLD").length;

  return (
    <div className="page">
      <div className="container">
        <div className="dash-header">
          <div>
            <div className="eyebrow">Seller Dashboard</div>
            <h2>Welcome back, {user?.name?.split(" ")[0]}</h2>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link to="/seller/add-property" className="btn btn-primary btn-sm">+ Add Property</Link>
            <Link to="/seller/add-land" className="btn btn-outline btn-sm">+ Add Land</Link>
          </div>
        </div>

        <div className="stat-row">
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : properties.length}</div>
            <div className="stat-label">Total Listings</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : approved}</div>
            <div className="stat-label">Approved</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : pending}</div>
            <div className="stat-label">Pending Review</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : sold}</div>
            <div className="stat-label">Sold</div>
          </div>
        </div>

        <div className="section-head">
          <div><h3 style={{ marginBottom: 0 }}>Your Listings</h3></div>
          <Link to="/seller/my-properties" className="btn btn-outline btn-sm">Manage all</Link>
        </div>

        {loading ? (
          <div className="loading-text">Loading…</div>
        ) : properties.length === 0 ? (
          <div className="empty-state">
            <h3>You haven't listed anything yet</h3>
            <p>Add a property or land listing to start reaching buyers.</p>
          </div>
        ) : (
          <div className="card-list" style={{ marginBottom: 36 }}>
            {properties.slice(0, 4).map((p) => (
              <div className="list-card" key={p.id}>
                <div>
                  <span className={`status-badge status-${p.propertyStatus}`} style={{ position: "static", marginRight: 10 }}>
                    {p.propertyStatus}
                  </span>
                  <strong>{p.title}</strong>
                  <div style={{ fontSize: 13, color: "var(--slate-light)", marginTop: 4 }}>
                    {formatPropertyType(p.propertyType)} · {formatPrice(p.price)}
                  </div>
                </div>
                <Link to={`/properties/${p.id}`} className="btn btn-ghost btn-sm">View</Link>
              </div>
            ))}
          </div>
        )}

        <div className="section-head">
          <div><h3 style={{ marginBottom: 0 }}>Recent Enquiries</h3></div>
          <Link to="/seller/enquiries" className="btn btn-outline btn-sm">View all</Link>
        </div>

        {loading ? (
          <div className="loading-text">Loading…</div>
        ) : enquiries.length === 0 ? (
          <div className="empty-state">
            <h3>No enquiries yet</h3>
            <p>When buyers message you about a listing, they'll show up here.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Property</th><th>Buyer</th><th>Message</th><th>Status</th></tr>
            </thead>
            <tbody>
              {enquiries.slice(0, 5).map((eq) => (
                <tr key={eq.id}>
                  <td>{eq.propertyTitle}</td>
                  <td>{eq.buyerName}</td>
                  <td style={{ maxWidth: 260 }}>{eq.message}</td>
                  <td>{eq.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
