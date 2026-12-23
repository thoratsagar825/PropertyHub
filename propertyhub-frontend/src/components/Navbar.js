import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const dashboardPath =
    user?.role === "ADMIN" ? "/admin" : user?.role === "SELLER" ? "/seller" : "/buyer";

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          <span className="mark" />
          PropertyHub
        </Link>

        <nav className="nav-links">
          <Link to="/" className={isActive("/") ? "active" : ""}>Home</Link>
          <Link to="/properties" className={isActive("/properties") ? "active" : ""}>Buy</Link>
          <Link to="/land" className={isActive("/land") ? "active" : ""}>Land &amp; Plots</Link>
          {user && (
            <Link to={dashboardPath} className={location.pathname.startsWith(dashboardPath) ? "active" : ""}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="nav-cta">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-brass btn-sm">Get Started</Link>
            </>
          ) : (
            <>
              <Link to="/profile" className="nav-user">
                {user.name.split(" ")[0]}
                <span className="role-chip">{user.role}</span>
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
