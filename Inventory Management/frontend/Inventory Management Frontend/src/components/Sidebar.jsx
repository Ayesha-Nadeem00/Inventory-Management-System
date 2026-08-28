import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "🏠", end: true },
  { to: "/products", label: "Products", icon: "📦" },
  { to: "/categories", label: "Categories", icon: "🗂️" },
  { to: "/suppliers", label: "Suppliers", icon: "🚚" },
  { to: "/inventory", label: "Inventory", icon: "🔄" },
  { to: "/inventory/history", label: "Inventory History", icon: "🕘" },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon">📦</span>
          Inventory Mgmt
        </div>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Only shown on small screens when the sidebar is open */}
      <div className={`sidebar-backdrop ${open ? "open" : ""}`} onClick={onClose} />
    </>
  );
}
