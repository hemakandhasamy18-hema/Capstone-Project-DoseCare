import { NavLink } from "react-router-dom";

function Navbar() {
  const navItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "My Medicines", path: "/medicines" },
    { name: "Add Medicine", path: "/add-medicine" },
    { name: "Reminders", path: "/reminders" },
    { name: "My Profile", path: "/profile" },
  ];

  return (
    <nav className="dosecare-navigation">
      <div className="navigation-brand">
        <span className="navigation-logo">✚</span>
        <span>DoseCare</span>
      </div>

      <div className="navigation-links">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "navigation-link active" : "navigation-link"
            }
          >
            {item.name}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default Navbar;
