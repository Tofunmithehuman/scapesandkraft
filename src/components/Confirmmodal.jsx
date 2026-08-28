import { useEffect } from "react";

// Generic confirm dialog. Controlled via `open`; parent owns the target/id.
const ConfirmModal = ({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center bg-black/40 px-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-sm shadow-lg w-full max-w-sm p-6"
      >
        <h3 id="confirm-modal-title" className="text-lg font-bold text-black/90 mb-2">
          {title}
        </h3>
        {message && <p className="text-sm text-black/60 mb-6">{message}</p>}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-semibold px-4 py-2 rounded-sm border border-black/10 hover:bg-black/5 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            autoFocus
            className={`text-sm font-semibold px-4 py-2 rounded-sm text-white shadow-md transition-colors ${
              danger ? "bg-red-600 hover:bg-red-700" : "bg-[#256a48] hover:bg-[#1e5539]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;