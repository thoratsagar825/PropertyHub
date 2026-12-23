import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyFavorites, getBuyerEnquiries } from "../api/propertyApi";
import { useAuth } from "../context/AuthContext";
import PropertyCard from "../components/PropertyCard";

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMyFavorites(), getBuyerEnquiries()])
      .then(([favRes, eqRes]) => {
        setFavorites(favRes.data);
        setEnquiries(eqRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="container">
        <div className="dash-header">
          <div>
            <div className="eyebrow">Buyer Dashboard</div>
            <h2>Welcome back, {user?.name?.split(" ")[0]}</h2>
          </div>
          <Link to="/properties" className="btn btn-primary btn-sm">Browse Properties</Link>
        </div>

        <div className="stat-row">
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : favorites.length}</div>
            <div className="stat-label">Saved Favorites</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : enquiries.length}</div>
            <div className="stat-label">Enquiries Sent</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : enquiries.filter((e) => e.status === "RESPONDED").length}</div>
            <div className="stat-label">Responded</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{loading ? "—" : enquiries.filter((e) => e.status === "NEW").length}</div>
            <div className="stat-label">Awaiting Reply</div>
          </div>
        </div>

        <div style={{ marginBottom: 28 }}>
          <Link to="/buyer/enquiries" className="btn btn-outline btn-sm">View Sent Enquiries</Link>
        </div>

        <div className="section-head">
          <div><h3 style={{ marginBottom: 0 }}>Recent Favorites</h3></div>
          <Link to="/buyer/favorites" className="btn btn-outline btn-sm">View all</Link>
        </div>

        {loading ? (
          <div className="loading-text">Loading…</div>
        ) : favorites.length === 0 ? (
          <div className="empty-state">
            <h3>No favorites yet</h3>
            <p>Browse listings and tap the heart icon to save properties here.</p>
          </div>
        ) : (
          <div className="grid-3">
            {favorites.slice(0, 3).map((f) => (
              <PropertyCard key={f.favoriteId} property={f.property} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
