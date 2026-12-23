import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPropertyById, sendEnquiry, addFavorite, removeFavorite, getMyFavorites } from "../api/propertyApi";
import { useAuth } from "../context/AuthContext";
import { formatPrice, formatPropertyType, formatAreaUnit, isLandType, buildWhatsappLink } from "../utils/format";

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState(
    "Hello, I am interested in your property listed on PropertyHub."
  );
  const [enquiryStatus, setEnquiryStatus] = useState(null); // 'success' | 'error' | null
  const [enquirySending, setEnquirySending] = useState(false);

  useEffect(() => {
    setLoading(true);
    getPropertyById(id)
      .then((res) => setProperty(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.role === "BUYER") {
      getMyFavorites()
        .then((res) => setIsFavorite(res.data.some((f) => f.property.id === Number(id))))
        .catch(() => {});
    }
  }, [user, id]);

  const toggleFavorite = async () => {
    if (!user) return navigate("/login", { state: { from: `/properties/${id}` } });
    try {
      if (isFavorite) {
        await removeFavorite(id);
        setIsFavorite(false);
      } else {
        await addFavorite(id);
        setIsFavorite(true);
      }
    } catch {
      // no-op; favorite state stays as-is on failure
    }
  };

  const handleCall = () => {
    if (property.sellerPhone) window.location.href = `tel:${property.sellerPhone}`;
  };

  const handleWhatsapp = () => {
    if (property.sellerWhatsapp) {
      window.open(buildWhatsappLink(property.sellerWhatsapp, property.title), "_blank");
    }
  };

  const handleSendEnquiry = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login", { state: { from: `/properties/${id}` } });
    setEnquirySending(true);
    setEnquiryStatus(null);
    try {
      await sendEnquiry({ propertyId: Number(id), message: enquiryMessage });
      setEnquiryStatus("success");
    } catch {
      setEnquiryStatus("error");
    } finally {
      setEnquirySending(false);
    }
  };

  if (loading) return <div className="page container"><div className="loading-text">Loading property…</div></div>;
  if (notFound || !property) {
    return (
      <div className="page container">
        <div className="empty-state">
          <h3>Property not found</h3>
          <p>This listing may have been removed or is no longer available.</p>
        </div>
      </div>
    );
  }

  const land = isLandType(property.propertyType);

  return (
    <div className="page">
      <div className="container">
        <div className="pd-grid">
          <div>
            <div className="pd-gallery">
              <div className="pd-gallery-main">
                {property.images && property.images.length > 0 ? (
                  <img src={property.images[0]} alt={property.title} />
                ) : (
                  <span>No images uploaded for this listing</span>
                )}
              </div>
            </div>

            <span className="property-type-tag">{formatPropertyType(property.propertyType)}</span>
            <h1 style={{ fontSize: 30, marginTop: 6 }}>{property.title}</h1>
            <p className="property-loc" style={{ fontSize: 15 }}>
              {[property.location, property.city, property.state].filter(Boolean).join(", ")}
            </p>

            <div className="pd-facts">
              <div className="pd-fact">
                <div className="val">{formatPrice(property.price)}</div>
                <div className="lbl">Price</div>
              </div>
              <div className="pd-fact">
                <div className="val">{land ? (property.plotSize ?? "—") : (property.area ?? "—")}</div>
                <div className="lbl">{land ? `Plot Size (${formatAreaUnit(property.areaUnit)})` : "Area (sq.ft)"}</div>
              </div>
              {!land && (
                <>
                  <div className="pd-fact">
                    <div className="val">{property.bedrooms ?? "—"}</div>
                    <div className="lbl">Bedrooms</div>
                  </div>
                  <div className="pd-fact">
                    <div className="val">{property.bathrooms ?? "—"}</div>
                    <div className="lbl">Bathrooms</div>
                  </div>
                </>
              )}
              {land && (
                <div className="pd-fact">
                  <div className="val">{property.landType ?? "—"}</div>
                  <div className="lbl">Land Type</div>
                </div>
              )}
            </div>

            <h3>Description</h3>
            <p style={{ lineHeight: 1.7, color: "var(--slate)" }}>
              {property.description || "No description provided."}
            </p>

            {land && property.locationDetails && (
              <>
                <h3>Location Details</h3>
                <p style={{ lineHeight: 1.7, color: "var(--slate)" }}>{property.locationDetails}</p>
              </>
            )}
          </div>

          <div>
            <div className="sidebar-card">
              <div className="seller-name">{property.sellerName}</div>
              <p style={{ fontSize: 13, color: "var(--slate-light)", marginTop: 0 }}>Listed by seller</p>

              {user?.role === "BUYER" && (
                <button
                  className={`badge-fav ${isFavorite ? "active" : ""}`}
                  onClick={toggleFavorite}
                  title={isFavorite ? "Remove from favorites" : "Save to favorites"}
                  style={{ marginBottom: 14 }}
                >
                  {isFavorite ? "♥" : "♡"}
                </button>
              )}

              <div className="contact-actions">
                <button
                  className="btn btn-primary btn-block"
                  onClick={handleCall}
                  disabled={!property.sellerPhone}
                >
                  📞 Call Seller
                </button>
                <button
                  className="btn btn-brass btn-block"
                  onClick={handleWhatsapp}
                  disabled={!property.sellerWhatsapp}
                >
                  💬 WhatsApp Seller
                </button>
              </div>
              {(!property.sellerPhone || !property.sellerWhatsapp) && (
                <p style={{ fontSize: 12, color: "var(--slate-light)", marginTop: 8 }}>
                  The seller has kept some contact options private.
                </p>
              )}

              <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "20px 0" }} />

              <h4 style={{ fontSize: 15 }}>Send an Enquiry</h4>
              {!property.enquiryAllowed ? (
                <p style={{ fontSize: 13, color: "var(--slate-light)" }}>
                  This seller isn't accepting enquiries right now.
                </p>
              ) : (
                <form onSubmit={handleSendEnquiry}>
                  {enquiryStatus === "success" && (
                    <div className="alert alert-success">Enquiry sent to the seller!</div>
                  )}
                  {enquiryStatus === "error" && (
                    <div className="alert alert-error">Could not send enquiry. Please try again.</div>
                  )}
                  <div className="field">
                    <textarea
                      rows={4}
                      value={enquiryMessage}
                      onChange={(e) => setEnquiryMessage(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-outline btn-block" disabled={enquirySending}>
                    {enquirySending ? "Sending…" : "Send Enquiry"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
