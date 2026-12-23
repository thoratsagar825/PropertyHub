import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>PropertyHub</h4>
            <p style={{ maxWidth: 280 }}>
              A straightforward marketplace for buying, selling, and listing
              property, plots, and land — with direct owner contact, no
              middlemen required.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <p><Link to="/properties">Browse properties</Link></p>
            <p><Link to="/land">Browse land &amp; plots</Link></p>
            <p><Link to="/register">Create an account</Link></p>
          </div>
          <div>
            <h4>For Sellers</h4>
            <p><Link to="/seller/add-property">List a property</Link></p>
            <p><Link to="/seller/add-land">List land or a plot</Link></p>
            <p><Link to="/seller">Seller dashboard</Link></p>
          </div>
          <div>
            <h4>Company</h4>
            <p>About PropertyHub</p>
            <p>Contact support</p>
            <p>Terms &amp; privacy</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} PropertyHub. All rights reserved.</span>
          <span>Built for buyers and sellers who'd rather talk directly.</span>
        </div>
      </div>
    </footer>
  );
}
