export default function LoadingView() {
  return (
    <div className="state-view" aria-live="polite">
      <div className="spinner-ring" aria-hidden="true" />
      <p>Fetching weather data…</p>
    </div>
  );
}
