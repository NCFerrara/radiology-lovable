export default function ExportPanel() {
  return (
    <div className="rounded-lg border border-edge bg-surface-alt p-4 text-center">
      <p className="text-sm text-content-secondary mb-2">Export and integration options</p>
      <div className="flex justify-center gap-3">
        <button className="rounded-lg border border-edge bg-surface px-4 py-2 text-sm font-medium text-content transition-colors hover:bg-surface-elevated">
          Export CSV
        </button>
        <button className="rounded-lg border border-edge bg-surface px-4 py-2 text-sm font-medium text-content transition-colors hover:bg-surface-elevated">
          Export PDF Report
        </button>
        <button className="rounded-lg border border-edge bg-surface px-4 py-2 text-sm font-medium text-content transition-colors hover:bg-surface-elevated">
          API Access
        </button>
      </div>
    </div>
  );
}
