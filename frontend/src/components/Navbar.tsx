import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Navbar() {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  const navLinkStyle = (path: string) => ({
    padding: "0.75rem 1.25rem",
    borderRadius: "0.5rem",
    color: isActive(path) ? "white" : "#cbd5e1",
    backgroundColor: isActive(path) ? "#3b82f6" : "transparent",
    textDecoration: "none",
    fontWeight: isActive(path) ? "600" : "500",
    transition: "all 0.2s",
    fontSize: "0.95rem",
  });

  if (!user) {
    return null;
  }

  return (
    <nav
      style={{
        backgroundColor: "#1e293b",
        borderBottom: "1px solid #334155",
        padding: "1rem 2rem",
        position: "sticky",
        top: 0,
        zIndex: 1000,
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Logo */}
        <Link
          to="/dashboard"
          style={{
            fontSize: "1.5rem",
            fontWeight: "bold",
            color: "white",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <span style={{ fontSize: "1.75rem" }}>🎙️</span>
          <span>Voice API</span>
        </Link>

        {/* Navigation Links */}
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Link to="/dashboard" style={navLinkStyle("/dashboard")}>
            📊 Dashboard
          </Link>
          <Link to="/keys" style={navLinkStyle("/keys")}>
            🔑 API Keys
          </Link>
          <Link to="/usage" style={navLinkStyle("/usage")}>
            📈 Usage
          </Link>
          <Link to="/plans" style={navLinkStyle("/plans")}>
            💎 Plans
          </Link>
          <Link to="/docs" style={navLinkStyle("/docs")}>
            📚 Docs
          </Link>
        </div>

        {/* User Menu */}
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
            }}
          >
            <span style={{ color: "#cbd5e1", fontSize: "0.875rem" }}>
              {user.email}
            </span>
            <span style={{ color: "#64748b", fontSize: "0.75rem" }}>
              Free Plan
            </span>
          </div>
          <button
            onClick={logout}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#374151",
              color: "white",
              border: "none",
              borderRadius: "0.375rem",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: "500",
              transition: "background-color 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#4b5563")}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#374151")}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
