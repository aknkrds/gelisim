import { useEffect } from "react";

type ToastProps = {
  message: string | null;
  onClear: () => void;
  durationMs?: number;
};

export function Toast({ message, onClear, durationMs = 2500 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onClear, durationMs);
    return () => window.clearTimeout(t);
  }, [message, onClear, durationMs]);

  if (!message) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50">
      <div className="pointer-events-auto max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-lg">
        {message}
      </div>
    </div>
  );
}

