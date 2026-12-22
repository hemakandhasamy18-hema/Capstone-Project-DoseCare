import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDoseCare } from "../context/DoseCareContext";
import {
  BrandMark,
  IconCalendar,
  IconClock,
  IconClose,
  IconHome,
  IconLogout,
  IconPill,
  IconPlus,
  IconUser,
  IconUsers,
} from "./Icons";
import "../styles/sidebar.css";

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { computed } = useDoseCare();

  const duePending = computed.dueCount + computed.missedCount;

  const groups = [
    {
      label: "Core Care",
      items: [
        { name: "Dashboard", path: "/dashboard", icon: <IconHome size={18} /> },
        { name: "My Medicines", path: "/medicines", icon: <IconPill size={18} /> },
        { name: "Add Medicine", path: "/add-medicine", icon: <IconPlus size={18} /> },
        {
          name: "Reminders",
          path: "/reminders",
          icon: <IconClock size={18} />,
          badge: duePending > 0 ? duePending : null,
        },
      ],
    },
    {
      label: "Smart Insights",
      items: [
        { name: "Health Calendar", path: "/calendar", icon: <IconCalendar size={18} /> },
        { name: "Family Care", path: "/family", icon: <IconUsers size={18} /> },
      ],
    },
    {
      label: "Account",
      items: [
        { name: "My Profile", path: "/profile", icon: <IconUser size={18} /> },
      ],
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    onClose?.();
    navigate("/login");
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <Link to="/dashboard" className="sidebar-brand-link" onClick={onClose}>
            <BrandMark size={38} />
            <div className="brand-wordmark">
              <h1 className="brand-name">
                Dose<span>Care</span>
              </h1>
              <p className="brand-tagline">Every Dose Matters</p>
            </div>
          </Link>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <IconClose size={18} />
          </button>
        </div>

        <nav className="sidebar-navigation">
          {groups.map((group) => (
            <div className="sidebar-group" key={group.label}>
              <p className="sidebar-section-title">{group.label}</p>

              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                >
                  <span className="sidebar-active-indicator" />
                  <span className="sidebar-icon">{item.icon}</span>
                  <span className="sidebar-link-name">{item.name}</span>
                  {item.badge ? (
                    <span className="sidebar-pill-count">{item.badge}</span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <span className="sidebar-icon">
              <IconLogout size={17} />
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
