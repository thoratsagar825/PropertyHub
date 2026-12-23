import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyProperties, deleteProperty, setPropertyAvailability } from "../api/propertyApi";
import { formatPrice, formatPropertyType } from "../utils/format";

export default function MyProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    getMyProperties()
      .then((res) => setProperties(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this listing permanently?")) return;
    await deleteProperty(id);
    load();
  };

  const handleMarkSold = async (id) => {
    await setPropertyAvailability(id, "SOLD");
    load();
  };

  const handleRelist = async (id) => {
    await setPropertyAvailability(id, "PENDING");
    load();
  };

  return (
    <div className="page">
      <div className="container">
        <div className="dash-header">
          <div>
            <div className="eyebrow">Seller</div>
            <h2>My Properties</h2>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link to="/seller/add-property" className="btn btn-primary btn-sm">+ Add Property</Link>
            <Link to="/seller/add-land" className="btn btn-outline btn-sm">+ Add Land</Link>
          </div>
        </div>

        {loading ? (
          <div className="loading-text">Loading your listings…</div>
        ) : properties.length === 0 ? (
          <div className="empty-state">
            <h3>You haven't listed anything yet</h3>
            <p>Add a property or a plot of land to get started.</p>
          </div>
        ) : (
          <div className="card-list">
            {properties.map((p) => (
              <div className="list-card" key={p.id}>
                <div>
                  <span className={`status-badge status-${p.propertyStatus}`} style={{ position: "static", marginRight: 10 }}>
                    {p.propertyStatus}
                  </span>
                  <strong>{p.title}</strong>
                  <div style={{ fontSize: 13, color: "var(--slate-light)", marginTop: 4 }}>
                    {formatPropertyType(p.propertyType)} · {formatPrice(p.price)} · {[p.location, p.city].filter(Boolean).join(", ")}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/properties/${p.id}`)}>View</button>
                  {p.propertyStatus !== "SOLD" ? (
                    <button className="btn btn-outline btn-sm" onClick={() => handleMarkSold(p.id)}>Mark Sold</button>
                  ) : (
                    <button className="btn btn-outline btn-sm" onClick={() => handleRelist(p.id)}>Relist</button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
