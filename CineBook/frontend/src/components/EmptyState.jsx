export default function EmptyState({ icon = 'inbox', title, text, children }) {
  return (
    <div className="empty-state">
      <i className={`bi bi-${icon}`} />
      <h5>{title}</h5>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}
