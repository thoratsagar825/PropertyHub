import React, { useEffect, useState } from "react";
import { getMyFavorites, removeFavorite } from "../api/propertyApi";
import PropertyCard from "../components/PropertyCard";

export default function FavoriteProperties() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getMyFavorites()
      .then((res) => setFavorites(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleRemove = async (propertyId) => {
    await removeFavorite(propertyId);
    load();
  };

  return (
    <div className="page">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="eyebrow">Buyer</div>
            <h2>Favorite Properties</h2>
          </div>
        </div>

        {loading ? (
          <div className="loading-text">Loading favorites…</div>
        ) : favorites.length === 0 ? (
          <div className="empty-state">
            <h3>No favorites yet</h3>
            <p>Save properties you're interested in to find them here later.</p>
          </div>
        ) : (
          <div className="grid-3">
            {favorites.map((f) => (
              <div key={f.favoriteId} style={{ position: "relative" }}>
                <PropertyCard property={f.property} />
                <button
                  className="btn btn-danger btn-sm btn-block"
                  style={{ marginTop: 8 }}
                  onClick={() => handleRemove(f.property.id)}
                >
                  Remove from Favorites
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
