import { useAppContext } from "../../Context/Context";
import { CheckCircle, XCircle, Info, X } from "lucide-react";
import "./Toast.css";

const Toast = () => {
    const { toast, showToast } = useAppContext();

    if (!toast) return null;

    const icons = {
        success: <CheckCircle size={22} className="toast-icon" />,
        error: <XCircle size={22} className="toast-icon" />,
        info: <Info size={22} className="toast-icon" />,
    };

    const handleClose = () => {
        showToast(null);
    };

    return (
        <div className="toast-container">
            <div className={`toast ${toast.type}`}>
                {icons[toast.type] || icons.info}
                <span className="toast-message">{toast.message}</span>
                <button className="toast-close" onClick={handleClose}>
                    <X size={18} />
                </button>
            </div>
        </div>
    );
};

export default Toast;
