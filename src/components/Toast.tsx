interface ToastProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
}

export function Toast({ message, actionLabel, onAction, onDismiss }: ToastProps) {
  return (
    <div className="toast-enter glass-strong fixed bottom-5 left-1/2 z-50 flex w-[min(92vw,420px)] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl px-4 py-3">
      <p className="text-sm">{message}</p>
      <div className="flex items-center gap-2">
        {actionLabel && onAction ? (
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-sm font-semibold text-[var(--accent)]"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        ) : null}
        <button type="button" className="text-sm text-[var(--muted)]" onClick={onDismiss}>
          Close
        </button>
      </div>
    </div>
  );
}
