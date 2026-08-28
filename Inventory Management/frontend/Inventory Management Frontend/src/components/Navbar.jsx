export default function Navbar({ title, onMenuClick }) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="navbar-menu-btn" onClick={onMenuClick} aria-label="Toggle menu">
          ☰
        </button>
        <span className="navbar-title">{title}</span>
      </div>

      <div className="navbar-profile">
        <div className="navbar-profile-text">
          <div className="navbar-profile-name">Admin</div>
          <div className="navbar-profile-role">Inventory Manager</div>
        </div>
        <div className="navbar-avatar">A</div>
      </div>
    </header>
  );
}
