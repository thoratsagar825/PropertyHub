import React from "react";
import { Link } from "react-router-dom";
import { formatPrice, formatPropertyType } from "../utils/format";

export default function PropertyCard({ property, showStatus = false }) {
  const cover = property.images && property.images.length > 0 ? property.images[0] : null;

  return (
    <div className="property-card">
      <div className="property-media">
        {cover ? <img src={cover} alt={property.title} /> : <span>No image available</span>}
        {showStatus && (
          <span className={`status-badge status-${property.propertyStatus}`}>
            {property.propertyStatus}
          </span>
        )}
        <span className="price-tag">{formatPrice(property.price)}</span>
      </div>
      <div className="property-body">
        <span className="property-type-tag">{formatPropertyType(property.propertyType)}</span>
        <h3>{property.title}</h3>
        <div className="property-loc">
          {[property.location, property.city].filter(Boolean).join(", ") || "Location not specified"}
        </div>
        <div className="property-meta">
          {property.area ? <span>{property.area} area</span> : null}
          {property.bedrooms ? <span>{property.bedrooms} bed</span> : null}
          {property.bathrooms ? <span>{property.bathrooms} bath</span> : null}
        </div>
        <Link to={`/properties/${property.id}`} className="btn btn-outline btn-sm btn-block">
          View Details
        </Link>
      </div>
    </div>
  );
}
