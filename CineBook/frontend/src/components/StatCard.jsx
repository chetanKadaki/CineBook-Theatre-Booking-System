export default function StatCard({ icon, label, value, tint }) {
  return (
    <div className="card-soft stat-card">
      <div className={`stat-icon tint-${tint}`}><i className={`bi bi-${icon}`} /></div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}
