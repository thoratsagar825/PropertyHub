import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    whatsappNumber: "",
    role: "BUYER",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form);
      navigate(user.role === "SELLER" ? "/seller" : "/buyer", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container auth-wrap">
        <h1>Create your account</h1>
        <p className="auth-sub">Join PropertyHub as a buyer or a seller.</p>

        <div className="form-card">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="role-toggle">
            <div
              className={`role-option ${form.role === "BUYER" ? "active" : ""}`}
              onClick={() => setForm({ ...form, role: "BUYER" })}
            >
              I'm a Buyer
            </div>
            <div
              className={`role-option ${form.role === "SELLER" ? "active" : ""}`}
              onClick={() => setForm({ ...form, role: "SELLER" })}
            >
              I'm a Seller
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Full name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
              />
            </div>
            <div className="field">
              <label>Email address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label>Phone number</label>
                <input
                  value={form.phoneNumber}
                  onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="field">
                <label>WhatsApp number</label>
                <input
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
