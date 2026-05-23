import { useEffect } from 'react';
import useGameStore from '../stores/useGameStore';

export default function ToastContainer() {
  const toasts = useGameStore((s) => s.toasts);
  const dismissToast = useGameStore((s) => s.dismissToast);

  useEffect(() => {
    toasts.forEach((toast) => {
      const timer = setTimeout(() => {
        dismissToast(toast.id);
      }, toast.duration || 3000);
      return () => clearTimeout(timer);
    });
  }, [toasts, dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type}`}
          onClick={() => dismissToast(toast.id)}
        >
          <span className="toast-icon">
            {toast.type === 'xp' && '⚡'}
            {toast.type === 'badge' && '🏅'}
            {toast.type === 'streak' && '🔥'}
            {toast.type === 'level' && '🎉'}
          </span>
          <div className="toast-content">
            <div className="toast-title">{toast.title}</div>
            {toast.message && (
              <div className="toast-message">{toast.message}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
