import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';

type ToastKind = 'success' | 'info' | 'error';

interface ToastMessage {
  id: number;
  text: string;
  kind: ToastKind;
}

interface ToastContextValue {
  showToast: (text: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => undefined });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-[calc(140px+var(--safe-bottom))] left-1/2 z-[90] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:bottom-24 md:left-auto md:right-6 md:translate-x-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-dv-enter flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#1B1430]/95 px-4 py-3 text-sm font-medium text-[#F8F7FC] shadow-2xl backdrop-blur-xl"
          >
            {toast.kind === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C084FC]" />}
            {toast.kind === 'info' && <Info className="h-4 w-4 shrink-0 text-[#A855F7]" />}
            {toast.kind === 'error' && <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />}
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  return useContext(ToastContext);
}
