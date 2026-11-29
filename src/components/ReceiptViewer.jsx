import { useEffect, useState } from "react";
import Icon from "./Icon.jsx";
import { getReceipt } from "../utils/receipts.js";

// Full-screen popup that shows a transaction's receipt photo
function ReceiptViewer({ item, onClose }) {
  const [url, setUrl] = useState(null);
  const [missing, setMissing] = useState(false);

  // Load the photo from IndexedDB when the viewer opens
  useEffect(() => {
    if (!item) return;
    let objectUrl;
    setUrl(null);
    setMissing(false);

    getReceipt(item.id).then((blob) => {
      if (!blob) return setMissing(true);
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });

    // Free the memory when the viewer closes
    return () => objectUrl && URL.revokeObjectURL(objectUrl);
  }, [item]);

  // Escape closes it
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!item) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="card receipt-viewer"
        role="dialog"
        aria-modal="true"
        aria-label={`Receipt for ${item.title}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="list-header">
          <h2 className="with-icon">
            <Icon name="paperclip" /> {item.title}
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close" autoFocus>
            <Icon name="x" />
          </button>
        </div>

        {missing && <p className="empty">Receipt photo not found on this device.</p>}
        {!missing && !url && <p className="empty">Loading…</p>}
        {url && (
          <>
            <img src={url} alt={`Receipt for ${item.title}`} className="receipt-full" />
            <a className="btn btn-outline btn-block" href={url} download={`receipt-${item.id}.jpg`}>
              <Icon name="download" size={16} /> Download
            </a>
          </>
        )}
      </div>
    </div>
  );
}

export default ReceiptViewer;
