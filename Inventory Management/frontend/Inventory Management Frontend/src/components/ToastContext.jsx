import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

// Lets any page call showToast("Saved!") or showToast("Failed", "error")
// to display a short-lived notification in the top-right corner.
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });

    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}

      {toast && (
        <div
          className="toast"
          style={{
            background: toast.type === "error" ? "#fdecea" : "#e5f6ee",
            color: toast.type === "error" ? "#c0392b" : "#1f8a5a",
            border: `1px solid ${toast.type === "error" ? "#f3c8c2" : "#bfe6d3"}`,
          }}
        >
          {toast.type === "error" ? "⚠️ " : "✅ "}
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
