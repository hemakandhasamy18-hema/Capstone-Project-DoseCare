import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDoseCare } from "../context/DoseCareContext";
import {
  IconAlert,
  IconBell,
  IconClock,
  IconPackage,
  IconTrophy,
  IconUsers,
} from "./Icons";

function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  const {
    notifications,
    computed,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDoseCare();

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const renderCategoryIcon = (category) => {
    switch (category) {
      case "refill":
        return <IconPackage size={16} />;
      case "family":
        return <IconUsers size={16} />;
      case "safety":
        return <IconAlert size={16} />;
      case "achievement":
        return <IconTrophy size={16} />;
      default:
        return <IconClock size={16} />;
    }
  };

  const handleItemClick = (item) => {
    markNotificationRead(item.id);
    setOpen(false);
    if (item.path) navigate(item.path);
  };

  return (
    <div className="dc-notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className="dc-notif-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications (${computed.unreadNotifications} unread)`}
        aria-expanded={open}
      >
        <IconBell size={19} />
        {computed.unreadNotifications > 0 && (
          <span className="dc-notif-badge">{computed.unreadNotifications}</span>
        )}
      </button>

      {open && (
        <div className="dc-notif-dropdown" role="dialog" aria-label="Smart Notification Center">
          <div className="dc-notif-head">
            <div>
              <h3>Smart Notifications</h3>
            </div>
            {computed.unreadNotifications > 0 && (
              <button
                type="button"
                className="dc-notif-markall"
                onClick={markAllNotificationsRead}
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="dc-notif-list">
            {notifications.length === 0 ? (
              <div style={{ padding: "28px 18px", textAlign: "center", color: "var(--dc-muted)", fontSize: "0.84rem" }}>
                You&apos;re all caught up!
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`dc-notif-item ${!item.read ? "unread" : ""}`}
                  onClick={() => handleItemClick(item)}
                >
                  <span className={`dc-notif-cat-icon ${item.category || "dose"}`}>
                    {renderCategoryIcon(item.category)}
                  </span>

                  <div className="dc-notif-body">
                    <div className="dc-notif-title-row">
                      <strong>{item.title}</strong>
                      {!item.read && <span className="dc-notif-unread-dot" />}
                    </div>
                    <p>{item.message}</p>
                    <span className="dc-notif-time">{item.time}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationCenter;
