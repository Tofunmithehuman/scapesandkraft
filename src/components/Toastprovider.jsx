import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(null);

let idCounter = 0;

// Wrap a subtree with <ToastProvider> to enable toast.success()/toast.error()
// via useToast() anywhere inside it. Renders its own fixed-position stack.
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const showToast = useCallback(
    (message, type = "success", duration = 4000) => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, message, type }]);
      timers.current[id] = setTimeout(() => removeToast(id), duration);
    },
    [removeToast],
  );

  const toast = {
    success: (message) => showToast(message, "success"),
    error: (message) => showToast(message, "error"),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-100 flex flex-col gap-2 sm:w-80">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`rounded-sm shadow-lg px-4 py-3 text-sm font-medium text-white flex items-start justify-between gap-3 ${
              t.type === "error" ? "bg-red-600" : "bg-[#256a48]"
            }`}
          >
            <span className="min-w-0 wrap-break-words">{t.message}</span>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss"
              className="opacity-80 hover:opacity-100 leading-none text-base shrink-0"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
};