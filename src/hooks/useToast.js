import { useState, useCallback } from "react";

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", duration = 3000) => {
    const id = Date.now().toString();
    const newToast = {
      id,
      message,
      type,
      duration,
    };

    setToasts((prevToasts) => [...prevToasts, newToast]);

    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    return id;
  }, []);

  const showSuccess = useCallback(
    (message, duration = 3000) => {
      return showToast(message, "success", duration);
    },
    [showToast],
  );

  const showError = useCallback(
    (message, duration = 4000) => {
      return showToast(message, "error", duration);
    },
    [showToast],
  );

  const showWarning = useCallback(
    (message, duration = 3000) => {
      return showToast(message, "warning", duration);
    },
    [showToast],
  );

  const showInfo = useCallback(
    (message, duration = 3000) => {
      return showToast(message, "info", duration);
    },
    [showToast],
  );

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  return {
    toasts,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
    clearAllToasts,
  };
};
