import { useState } from "react";
import { Link } from "react-router-dom";
import { useDoseCare } from "../context/DoseCareContext";
import { IconCheckCircle, IconHeart, IconMenu, IconSparkles } from "./Icons";
import NotificationCenter from "./NotificationCenter";
import Sidebar from "./Sidebar";
import "../styles/shell.css";

function AppShell({
  title,
  eyebrow = "DoseCare Health",
  actions = null,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, toast } = useDoseCare();

  const initials = (user?.name || "AS")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  return (
    <div className="dc-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dc-shell-main">
        <header className="dc-topbar">
          <div className="dc-topbar-left">
            <button
              type="button"
              className="dc-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <IconMenu size={20} />
            </button>

            <div style={{ minWidth: 0 }}>
              <span className="dc-topbar-eyebrow">{eyebrow}</span>
              <h1 className="dc-topbar-title">{title}</h1>
            </div>
          </div>

          <div className="dc-topbar-right">
            {actions}

            <NotificationCenter />

            <Link to="/profile" className="dc-user-chip" title="My Profile">
              <span className="dc-user-avatar">{initials}</span>
              <span className="dc-user-chip-name">{user?.name || "Ananya"}</span>
            </Link>
          </div>
        </header>

        <main className="dc-page-body dc-page-enter">{children}</main>

        <footer className="dc-shell-footer">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <IconHeart size={14} />
            DoseCare — Every Dose Matters, Every Life Counts
          </span>
          <span>Calm, accessible medication &amp; family care companion</span>
        </footer>
      </div>

      {toast && (
        <div className="dc-toast" role="status" aria-live="polite">
          <span className="dc-toast-icon">
            {toast.type === "celebrate" ? (
              <IconSparkles size={18} />
            ) : (
              <IconCheckCircle size={18} />
            )}
          </span>
          <div>
            <strong>{toast.title}</strong>
            {toast.description && <p>{toast.description}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default AppShell;
