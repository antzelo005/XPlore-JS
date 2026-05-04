export default function ProgressCard({ title, value, description, featured = false }) {
  return (
    <div className={`summary-card ${featured ? 'featured' : ''}`}>
      <h3>{title}</h3>
      <p className="summary-value">{value}</p>
      <p className="summary-description">{description}</p>
    </div>
  );
}
