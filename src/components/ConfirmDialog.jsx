import { useEffect } from "react";

// A popup that asks "Are you sure?" (replaces the browser's confirm box)
function ConfirmDialog({ dialog, onClose }) {
  // Press Escape to close
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!dialog) return null;

  function handleConfirm() {
    dialog.onConfirm();
    onClose();
  }

  return (
    // Clicking the dark background closes it
    <div className="overlay" onClick={onClose}>
      <div
        className="dialog card"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()} // don't close when clicking inside
      >
        <h2>{dialog.title}</h2>
        <p className="muted">{dialog.message}</p>

        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onClose} autoFocus>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={handleConfirm}>
            {dialog.confirmText || "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
