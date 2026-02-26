import { AlertTriangle, XCircle, CheckCircle } from "lucide-react";
import Modal from "../Common/Modal";
import Button from "../Common/Button";

const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Konfirmasi",
  message,
  type = "warning",
  confirmText = "Ya, Lanjutkan",
  cancelText = "Batal",
  loading = false,
}) => {
  const icons = {
    warning: AlertTriangle,
    danger: XCircle,
    success: CheckCircle,
  };

  const colors = {
    warning: "text-yellow-600",
    danger: "text-red-600",
    success: "text-green-600",
  };

  const Icon = icons[type];
  const color = colors[type];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="text-center">
        <div className={`mx-auto w-12 h-12 ${color} mb-4`}>
          <Icon className="w-full h-full" />
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 mb-6">{message}</p>

        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={onClose}
            fullWidth
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            variant={type === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            fullWidth
            loading={loading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationDialog;
