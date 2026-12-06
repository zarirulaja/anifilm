'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-xl bg-[#19191B] border border-white/[0.12] border-l-[3px] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-opacity duration-150 ${
              toast.type === 'success'
                ? 'border-l-[#4CC38A] text-[#EDEDEC]'
                : toast.type === 'error'
                ? 'border-l-[#E5484D] text-[#EDEDEC]'
                : 'border-l-[#5B8DEF] text-[#EDEDEC]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {toast.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-[#4CC38A] shrink-0" strokeWidth={1.5} />
              )}
              {toast.type === 'error' && (
                <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0" strokeWidth={1.5} />
              )}
              {toast.type === 'info' && (
                <Info className="w-4 h-4 text-[#5B8DEF] shrink-0" strokeWidth={1.5} />
              )}
              <span className="text-sm font-normal text-[#EDEDEC] truncate">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="text-[#85858B] hover:text-[#EDEDEC] p-1 rounded-lg transition-colors duration-150 shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}
