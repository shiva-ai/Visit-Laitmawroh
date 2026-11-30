export default function Loading() {
  return (
    <main className="page-loading" aria-busy="true">
      <div role="status">
        <span className="page-loading-spinner" aria-hidden="true" />
        <span>Loading your next stop…</span>
      </div>
    </main>
  );
}
