export default function Loading({ label = "Loading..." }) {
  return (
    <div className="loading-wrap">
      <span className="spinner" />
      {label}
    </div>
  );
}
