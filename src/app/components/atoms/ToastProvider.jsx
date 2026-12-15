"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

// Notifikasi singkat (toast). Pakai:
//   const toast = useToast();
//   toast.success("Berhasil."); toast.error("Gagal."); toast.info("Info.");
const ToastContext = createContext({
  show: () => 0,
  success: () => 0,
  error: () => 0,
  info: () => 0,
  dismiss: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

function Icon({ type }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  if (type === "success") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" />
        <path d="m8 12.5 2.8 2.8L16 9.5" />
      </svg>
    );
  }
  if (type === "error") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" x2="12" y1="7.5" y2="13" />
        <line x1="12" x2="12.01" y1="16.5" y2="16.5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="11" y2="16.5" />
      <line x1="12" x2="12.01" y1="7.5" y2="7.5" />
    </svg>
  );
}

export default function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setItems((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message, { type = "info", duration = 4500 } = {}) => {
      const id = ++nextId.current;
      setItems((list) => [...list.slice(-2), { id, message, type }]);
      if (duration > 0) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss],
  );

  const api = useMemo(
    () => ({
      show,
      dismiss,
      success: (m, o) => show(m, { ...o, type: "success" }),
      error: (m, o) => show(m, { ...o, type: "error" }),
      info: (m, o) => show(m, { ...o, type: "info" }),
    }),
    [show, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="lb-toasts">
        {items.map((t) => (
          <div
            key={t.id}
            className={`lb-toast lb-toast--${t.type}`}
            role={t.type === "error" ? "alert" : "status"}
          >
            <Icon type={t.type} />
            <span className="lb-toast-msg">{t.message}</span>
            <button type="button" className="lb-toast-x" aria-label="Tutup notifikasi" onClick={() => dismiss(t.id)}>
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
