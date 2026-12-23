import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllProperties } from "../api/propertyApi";
import PropertyCard from "../components/PropertyCard";

const CATEGORIES = [
  { type: "HOUSE", label: "Houses", icon: "🏠" },
  { type: "APARTMENT", label: "Apartments", icon: "🏢" },
  { type: "VILLA", label: "Villas", icon: "🏡" },
  { type: "COMMERCIAL", label: "Commercial", icon: "🏬" },
  { type: "PLOT", label: "Plots", icon: "📐" },
  { type: "LAND", label: "Land", icon: "🌾" },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    city: "",
    propertyType: "",
    maxPrice: "",
    location: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    getAllProperties()
      .then((res) => setFeatured(res.data.slice(0, 6)))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (form.city) {
      params.set("city", form.city);
    }

    if (form.propertyType) {
      params.set("propertyType", form.propertyType);
    }

    if (form.maxPrice) {
      params.set("maxPrice", form.maxPrice);
    }

    if (form.location) {
      params.set("location", form.location);
    }

    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-eyebrow">Property Marketplace</div>

          <h1>
            Buy, sell, or list land — talk to the owner directly.
          </h1>

          <p className="lead">
            PropertyHub connects buyers and sellers without a broker in the
            middle. Search verified listings, call or WhatsApp the owner in
            one tap, or list your own property or plot in minutes.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="City, e.g. Pune"
              value={form.city}
              onChange={(e) =>
                setForm({ ...form, city: e.target.value })
              }
            />

            <select
              value={form.propertyType}
              onChange={(e) =>
                setForm({
                  ...form,
                  propertyType: e.target.value,
                })
              }
            >
              <option value="">Any property type</option>

              {CATEGORIES.map((c) => (
                <option key={c.type} value={c.type}>
                  {c.label}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Max price (₹)"
              value={form.maxPrice}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxPrice: e.target.value,
                })
              }
            />

            <input
              type="text"
              placeholder="Locality, e.g. Kothrud"
              value={form.location}
              onChange={(e) =>
                setForm({
                  ...form,
                  location: e.target.value,
                })
              }
            />

            <button
              type="submit"
              className="btn btn-brass"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">Categories</div>
              <h2>Browse by property type</h2>
            </div>
          </div>

          <div
            className="grid-4"
            style={{
              gridTemplateColumns: "repeat(6, 1fr)",
            }}
          >
            {CATEGORIES.map((c) => (
              <div
                key={c.type}
                className="cat-tile"
                style={{ cursor: "pointer" }}
                onClick={() =>
                  navigate(
                    `/properties?propertyType=${c.type}`
                  )
                }
              >
                <div className="cat-icon">{c.icon}</div>

                <div className="cat-name">
                  {c.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="section"
        style={{ background: "var(--sand-deep)" }}
      >
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                Fresh on the market
              </div>

              <h2>Featured properties</h2>
            </div>

            <button
              className="btn btn-outline btn-sm"
              onClick={() => navigate("/properties")}
            >
              View all
            </button>
          </div>

          {loading ? (
            <div className="loading-text">
              Loading properties…
            </div>
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <h3>No approved listings yet</h3>

              <p>
                Once sellers list properties and admins approve
                them, they'll show up here.
              </p>
            </div>
          ) : (
            <div className="grid-3">
              {featured.map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                Why PropertyHub
              </div>

              <h2>Built around direct contact</h2>
            </div>
          </div>

          <div className="grid-3">
            <div className="feature-item">
              <div className="feature-icon">📞</div>

              <div>
                <h4>Call or WhatsApp instantly</h4>

                <p>
                  No message boards — reach the seller directly,
                  the moment you find a listing you like.
                </p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">✅</div>

              <div>
                <h4>Admin-verified listings</h4>

                <p>
                  Every property is reviewed before it goes public,
                  so fake or duplicate listings get filtered out.
                </p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">🔒</div>

              <div>
                <h4>Seller-controlled privacy</h4>

                <p>
                  Sellers decide exactly what contact details are
                  visible and whether they accept enquiries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}