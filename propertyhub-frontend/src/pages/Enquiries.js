import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getBuyerEnquiries, getSellerEnquiries, updateEnquiryStatus } from "../api/propertyApi";
import { formatDate } from "../utils/format";
import { Link } from "react-router-dom";

const STATUS_OPTIONS = ["NEW", "RESPONDED", "CLOSED"];

export default function Enquiries() {
  const { user } = useAuth();
  const isSeller = user?.role === "SELLER";
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const call = isSeller ? getSellerEnquiries() : getBuyerEnquiries();
    call.then((res) => setEnquiries(res.data)).finally(() => setLoading(false));
  };

  useEffect(load, [isSeller]);

  const handleStatusChange = async (id, status) => {
    await updateEnquiryStatus(id, status);
    load();
  };

  return (
    <div className="page">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="eyebrow">{isSeller ? "Seller" : "Buyer"}</div>
            <h2>{isSeller ? "Enquiries Received" : "My Sent Enquiries"}</h2>
          </div>
        </div>

        {loading ? (
          <div className="loading-text">Loading enquiries…</div>
        ) : enquiries.length === 0 ? (
          <div className="empty-state">
            <h3>No enquiries {isSeller ? "received" : "sent"} yet</h3>
            <p>{isSeller ? "Enquiries from interested buyers will show up here." : "Enquiries you send to sellers will show up here."}</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>{isSeller ? "Buyer" : "Seller"}</th>
                <th>Message</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((eq) => (
                <tr key={eq.id}>
                  <td><Link to={`/properties/${eq.propertyId}`}>{eq.propertyTitle}</Link></td>
                  <td>{isSeller ? eq.buyerName : eq.sellerName}</td>
                  <td style={{ maxWidth: 260 }}>{eq.message}</td>
                  <td>{formatDate(eq.createdAt)}</td>
                  <td>
                    {isSeller ? (
                      <select
                        value={eq.status}
                        onChange={(e) => handleStatusChange(eq.id, e.target.value)}
                        style={{ padding: "6px 8px", borderRadius: 6, border: "1px solid var(--border)" }}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={`status-badge status-${eq.status === "NEW" ? "PENDING" : eq.status === "RESPONDED" ? "APPROVED" : "SOLD"}`} style={{ position: "static" }}>
                        {eq.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
