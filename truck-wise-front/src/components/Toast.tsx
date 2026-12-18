import { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const styles =
    toast.type === 'success'
      ? 'bg-zinc-900 border-emerald-500/40 text-emerald-300'
      : toast.type === 'error'
      ? 'bg-zinc-900 border-red-500/40 text-red-300'
      : 'bg-zinc-900 border-zinc-700 text-zinc-200';

  return (
    <div
      className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md transition-all ${styles}`}
    >
      {toast.type === 'success' && <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />}
      {toast.type === 'error' && <AlertTriangle size={18} className="text-red-400 shrink-0" />}
      {toast.type === 'info' && <Info size={18} className="text-sky-400 shrink-0" />}
      <span className="text-sm font-medium flex-1">{toast.message}</span>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-zinc-500 hover:text-white transition-colors"
      >
        <X size={16} />
      </button>
    </div>
  );
}
