export default function ProgressCard({ title, value, description }) {
  return (
    <div className="summary-card">
      <h3>{title}</h3>
      <p style={{ fontSize: '2.2rem', margin: '0.75rem 0' }}>{value}</p>
      <p style={{ color: 'var(--muted)', margin: 0 }}>{description}</p>
    </div>
  );
}
