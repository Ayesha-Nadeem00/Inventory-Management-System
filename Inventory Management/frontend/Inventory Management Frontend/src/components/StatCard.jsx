export default function StatCard({ icon, label, value, warning = false }) {
  return (
    <div className="card stat-card">
      <div className={`stat-icon ${warning ? "warning" : ""}`}>{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
