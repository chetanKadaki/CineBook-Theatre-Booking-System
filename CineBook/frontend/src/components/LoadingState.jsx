export default function LoadingState({ rows = 5 }) {
  return (
    <div className="p-3" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton" />)}
    </div>
  );
}
