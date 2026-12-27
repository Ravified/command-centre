import { Download, X } from "lucide-react";

interface DownloadModalProps {
  onClose: () => void;
  onClean: () => void;
  onWorkspace: () => void;
}

export function DownloadModal({ onClose, onClean, onWorkspace }: DownloadModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="glass-strong w-full max-w-lg rounded-3xl p-6"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-label="Download desktop app"
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Offline desktop</p>
            <h2 className="font-display text-2xl">Download Command Centre</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close download dialog" className="rounded-xl p-2 hover:bg-white/5">
            <X size={18} />
          </button>
        </div>
        <p className="mb-4 text-sm text-[var(--muted)]">
          Download → Double-click to open in any browser → Pin or bookmark. 100% offline, your data stays on your device.
        </p>
        <div className="grid gap-3">
          <button
            type="button"
            data-testid="download-clean"
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] px-4 py-3 text-left hover:border-[var(--accent)]"
            onClick={onClean}
          >
            <span>
              <strong className="block">Clean template (.html)</strong>
              <span className="text-sm text-[var(--muted)]">A reusable starter file with the public demo workspace.</span>
            </span>
            <Download size={18} />
          </button>
          <button
            type="button"
            data-testid="download-workspace"
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] px-4 py-3 text-left hover:border-[var(--accent)]"
            onClick={onWorkspace}
          >
            <span>
              <strong className="block">Export my current workspace (.html)</strong>
              <span className="text-sm text-[var(--muted)]">Embeds your live board into a standalone file you can open anywhere.</span>
            </span>
            <Download size={18} />
          </button>
        </div>
        <p className="mt-5 border-t border-[var(--border)] pt-4 text-center text-xs text-[var(--muted)]">
          <a
            href="https://jetblok.com.au"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--text)]"
          >
            Built by <span className="font-semibold text-[var(--text)]">JetBlok Studio</span>
          </a>
        </p>
      </div>
    </div>
  );
}
