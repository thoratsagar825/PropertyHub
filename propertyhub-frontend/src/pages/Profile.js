import React, { useEffect, useState } from "react";
import { getMyProfile, updateMyProfile, updateContactPrivacy } from "../api/propertyApi";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getMyProfile()
      .then((res) => setProfile(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage("");
    try {
      const res = await updateMyProfile({
        name: profile.name,
        phoneNumber: profile.phoneNumber,
        whatsappNumber: profile.whatsappNumber,
      });
      setProfile(res.data);
      setMessage("Profile updated");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePrivacyToggle = async (key) => {
    setSavingPrivacy(true);
    const updated = { ...profile, [key]: !profile[key] };
    try {
      const res = await updateContactPrivacy({
        showPhonePublicly: updated.showPhonePublicly,
        allowWhatsappContact: updated.allowWhatsappContact,
        allowEnquiries: updated.allowEnquiries,
      });
      setProfile(res.data);
    } finally {
      setSavingPrivacy(false);
    }
  };

  if (loading || !profile) return <div className="page container"><div className="loading-text">Loading profile…</div></div>;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Account</div>
            <h2>My Profile</h2>
          </div>
        </div>

        <div className="form-card" style={{ marginBottom: 24 }}>
          {message && <div className="alert alert-success">{message}</div>}
          <form onSubmit={handleProfileSave}>
            <div className="field">
              <label>Full name</label>
              <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div className="field">
              <label>Email</label>
              <input value={profile.email} disabled />
            </div>
            <div className="field-row">
              <div className="field">
                <label>Phone number</label>
                <input value={profile.phoneNumber || ""} onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })} />
              </div>
              <div className="field">
                <label>WhatsApp number</label>
                <input value={profile.whatsappNumber || ""} onChange={(e) => setProfile({ ...profile, whatsappNumber: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Save Changes"}
            </button>
          </form>
        </div>

        {user?.role === "SELLER" && (
          <div className="form-card">
            <h3 style={{ fontSize: 16, marginBottom: 4 }}>Contact Privacy Settings</h3>
            <p style={{ fontSize: 13, color: "var(--slate-light)", marginTop: 0 }}>
              Control what buyers can see and do on your listings.
            </p>

            {[
              { key: "showPhonePublicly", label: "Show phone number publicly" },
              { key: "allowWhatsappContact", label: "Allow WhatsApp contact" },
              { key: "allowEnquiries", label: "Allow property enquiries" },
            ].map((opt) => (
              <div
                key={opt.key}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--border)" }}
              >
                <span style={{ fontSize: 14 }}>{opt.label}</span>
                <button
                  className={`btn btn-sm ${profile[opt.key] ? "btn-brass" : "btn-ghost"}`}
                  disabled={savingPrivacy}
                  onClick={() => handlePrivacyToggle(opt.key)}
                >
                  {profile[opt.key] ? "On" : "Off"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
