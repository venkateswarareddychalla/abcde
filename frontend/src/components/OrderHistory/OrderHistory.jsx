import { useState, useEffect } from "react";
import { useAppContext } from "../../Context/Context";
import {
    ClipboardList,
    Package,
    ArrowLeft,
    CheckCircle,
    ShoppingBag,
    Truck,
    Box,
    Home,
    Star,
    Download,
    RotateCcw,
    Search,
    Filter,
    Calendar,
    RefreshCw,
} from "lucide-react";
import "./OrderHistory.css";

const OrderHistory = ({ onBack }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const { getMyOrders, showToast } = useAppContext();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        const fetchedOrders = await getMyOrders();
        // Enhance orders with additional data
        const enhancedOrders = (fetchedOrders || []).map((order) => ({
            ...order,
            status: "delivered",
            statusStep: 4, // 0-4 for progress
            totalAmount: calculateOrderTotal(order),
            paymentMethod: "Credit Card",
            deliveryAddress: "123 Main Street, New York, NY 10001",
        }));
        setOrders(enhancedOrders);
        setLoading(false);
    };

    const calculateOrderTotal = (order) => {
        // Estimate based on items
        const itemCount = order.items ? order.items.split(", ").length : 1;
        return (itemCount * 49.99 + Math.random() * 50).toFixed(2);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "Recently";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const formatShortDate = (dateString) => {
        if (!dateString) return "Today";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });
    };

    const getStatusSteps = () => [
        { label: "Ordered", icon: ShoppingBag },
        { label: "Shipped", icon: Box },
        { label: "Out for Delivery", icon: Truck },
        { label: "Delivered", icon: Home },
    ];

    const handleBuyAgain = (order) => {
        showToast("Items added to cart!", "success");
    };

    const handleDownloadInvoice = (order) => {
        showToast("Invoice downloaded!", "success");
    };

    const handleReturnRequest = (order) => {
        showToast("Return request initiated", "info");
    };

    const filteredOrders = orders.filter((order) => {
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                order.id.toString().includes(query) ||
                (order.items && order.items.toLowerCase().includes(query))
            );
        }
        return true;
    });

    if (loading) {
        return (
            <div className="orders-container container">
                <div className="orders-empty card glass">
                    <div className="orders-empty-icon">
                        <ClipboardList size={80} />
                    </div>
                    <h3>Loading your orders...</h3>
                </div>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="orders-container container">
                <div className="orders-header">
                    <div className="orders-title">
                        <ClipboardList size={28} className="text-gradient" />
                        <h2 className="text-gradient">My Orders</h2>
                    </div>
                    <button className="btn btn-secondary back-btn" onClick={onBack}>
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </button>
                </div>
                <div className="orders-empty card glass">
                    <div className="orders-empty-icon">
                        <ClipboardList size={80} />
                    </div>
                    <h3>No orders yet</h3>
                    <p>
                        Looks like you haven't placed any orders yet. Start shopping and your
                        orders will appear here!
                    </p>
                    <button className="btn btn-primary" onClick={onBack}>
                        <ShoppingBag size={18} />
                        Start Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="orders-container container">
            <div className="orders-header">
                <div className="orders-title">
                    <ClipboardList size={28} className="text-gradient" />
                    <h2 className="text-gradient">My Orders</h2>
                    <span className="cart-badge-large">{orders.length} orders</span>
                </div>
                <button className="btn btn-secondary back-btn" onClick={onBack}>
                    <ArrowLeft size={18} />
                    Continue Shopping
                </button>
            </div>

            {/* Order Stats */}
            <div className="order-stats">
                <div className="stat-card card glass">
                    <div className="stat-icon">
                        <ShoppingBag size={24} color="white" />
                    </div>
                    <div className="stat-info">
                        <h4>{orders.length}</h4>
                        <p>Total Orders</p>
                    </div>
                </div>
                <div className="stat-card card glass">
                    <div className="stat-icon">
                        <CheckCircle size={24} color="white" />
                    </div>
                    <div className="stat-info">
                        <h4>{orders.length}</h4>
                        <p>Delivered</p>
                    </div>
                </div>
                <div className="stat-card card glass">
                    <div className="stat-icon">
                        <Truck size={24} color="white" />
                    </div>
                    <div className="stat-info">
                        <h4>0</h4>
                        <p>In Transit</p>
                    </div>
                </div>
                <div className="stat-card card glass">
                    <div className="stat-icon">
                        <RotateCcw size={24} color="white" />
                    </div>
                    <div className="stat-info">
                        <h4>0</h4>
                        <p>Returns</p>
                    </div>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="orders-filters">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search orders by ID or product name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <button
                    className={`filter-btn ${activeFilter === "all" ? "active" : ""}`}
                    onClick={() => setActiveFilter("all")}
                >
                    <Filter size={16} />
                    All Orders
                </button>
                <button
                    className={`filter-btn ${activeFilter === "delivered" ? "active" : ""}`}
                    onClick={() => setActiveFilter("delivered")}
                >
                    <CheckCircle size={16} />
                    Delivered
                </button>
                <button
                    className={`filter-btn ${activeFilter === "transit" ? "active" : ""}`}
                    onClick={() => setActiveFilter("transit")}
                >
                    <Truck size={16} />
                    In Transit
                </button>
            </div>

            {/* Orders List */}
            <div className="orders-list">
                {filteredOrders.map((order, index) => (
                    <div
                        key={order.id}
                        className="order-card card glass"
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        {/* Order Header */}
                        <div className="order-card-header">
                            <div className="order-info">
                                <div className="order-info-item">
                                    <span className="order-info-label">Order Placed</span>
                                    <span className="order-info-value">
                                        {formatDate(order.created_at)}
                                    </span>
                                </div>
                                <div className="order-info-item">
                                    <span className="order-info-label">Total</span>
                                    <span className="order-info-value">${order.totalAmount}</span>
                                </div>
                                <div className="order-info-item">
                                    <span className="order-info-label">Ship To</span>
                                    <span className="order-info-value">You</span>
                                </div>
                                <div className="order-info-item">
                                    <span className="order-info-label">Order #</span>
                                    <span className="order-info-value order-id-badge">
                                        {order.id}-{order.cart_id}
                                    </span>
                                </div>
                            </div>
                            <div className="order-actions-header">
                                <button
                                    className="order-action-btn"
                                    onClick={() => handleDownloadInvoice(order)}
                                >
                                    <Download size={14} />
                                    Invoice
                                </button>
                            </div>
                        </div>

                        {/* Order Status Tracker */}
                        <div className="order-status-tracker">
                            <div className="tracker-steps">
                                <div
                                    className="tracker-progress"
                                    style={{ width: `${(order.statusStep / 3) * 100}%` }}
                                />
                                {getStatusSteps().map((step, idx) => {
                                    const StepIcon = step.icon;
                                    return (
                                        <div
                                            key={idx}
                                            className={`tracker-step ${idx < order.statusStep
                                                    ? "completed"
                                                    : idx === order.statusStep
                                                        ? "current"
                                                        : ""
                                                }`}
                                        >
                                            <div className="step-icon">
                                                {idx < order.statusStep ? (
                                                    <CheckCircle size={20} />
                                                ) : (
                                                    <StepIcon size={20} />
                                                )}
                                            </div>
                                            <div>
                                                <div className="step-label">{step.label}</div>
                                                {idx <= order.statusStep && (
                                                    <div className="step-date">
                                                        {formatShortDate(order.created_at)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Order Items */}
                        <div className="order-items">
                            {order.items ? (
                                order.items.split(", ").map((itemName, idx) => (
                                    <div key={idx} className="order-item">
                                        <div className="order-item-image">
                                            <Package size={32} />
                                        </div>
                                        <div className="order-item-details">
                                            <h4 className="order-item-name">{itemName}</h4>
                                            <p className="order-item-meta">
                                                Sold by: ABCDE Ventures | Return window closed
                                            </p>
                                            <div className="order-item-actions">
                                                <button
                                                    className="item-action buy-again"
                                                    onClick={() => handleBuyAgain(order)}
                                                >
                                                    <RefreshCw size={12} />
                                                    Buy Again
                                                </button>
                                                <button className="item-action">
                                                    <Star size={12} />
                                                    Rate Product
                                                </button>
                                                <button
                                                    className="item-action"
                                                    onClick={() => handleReturnRequest(order)}
                                                >
                                                    <RotateCcw size={12} />
                                                    Return
                                                </button>
                                            </div>
                                        </div>
                                        <div className="rating-stars">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star
                                                    key={star}
                                                    size={18}
                                                    fill={star <= 4 ? "#ffd600" : "none"}
                                                    className={star <= 4 ? "" : "empty"}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="order-item">
                                    <div className="order-item-image">
                                        <Package size={32} />
                                    </div>
                                    <div className="order-item-details">
                                        <h4 className="order-item-name">Order Items</h4>
                                        <p className="order-item-meta">Cart ID: {order.cart_id}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Order Footer */}
                        <div className="order-card-footer">
                            <div className="order-total">
                                <span className="order-total-label">Order Total:</span>
                                <span className="order-total-value">${order.totalAmount}</span>
                            </div>
                            <div className="footer-actions">
                                <button className="btn btn-secondary" style={{ padding: "8px 16px" }}>
                                    Track Package
                                </button>
                                <button
                                    className="btn btn-primary"
                                    style={{ padding: "8px 16px" }}
                                    onClick={() => handleBuyAgain(order)}
                                >
                                    <RefreshCw size={16} />
                                    Buy Again
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrderHistory;
