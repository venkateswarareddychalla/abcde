import { useState, useEffect } from "react";
import { useAppContext } from "../../Context/Context";
import {
    ShoppingCart,
    Package,
    Trash2,
    ArrowLeft,
    CreditCard,
    Truck,
    Tag,
    Shield,
    Heart,
    Share2,
    Minus,
    Plus,
    Percent,
} from "lucide-react";
import "./Cart.css";

const Cart = ({ onBack, onCheckoutSuccess }) => {
    const [cart, setCart] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [couponCode, setCouponCode] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const { getMyCart, checkout, isLoading, showToast } = useAppContext();

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        setLoading(true);
        const cartData = await getMyCart();
        setCart(cartData.cart);
        // Add quantity and other computed fields to items
        const enhancedItems = (cartData.items || []).map((item) => ({
            ...item,
            quantity: 1,
            originalPrice: item.price * 1.25, // Show 25% discount
            brand: getBrandName(item.name),
            deliveryDays: Math.floor(Math.random() * 3) + 2,
        }));
        setItems(enhancedItems);
        setLoading(false);
    };

    const getBrandName = (name) => {
        const brands = ["TechPro", "EliteGear", "PremiumTech", "SmartLife", "ProMax"];
        return brands[Math.floor(Math.random() * brands.length)];
    };

    const getDeliveryDate = (days) => {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
        });
    };

    const handleQuantityChange = (itemId, delta) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === itemId
                    ? { ...item, quantity: Math.max(1, Math.min(10, item.quantity + delta)) }
                    : item
            )
        );
    };

    const handleRemoveItem = (itemId) => {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
        showToast("Item removed from cart", "success");
    };

    const handleApplyCoupon = () => {
        if (couponCode.toUpperCase() === "SAVE10") {
            setAppliedCoupon({ code: "SAVE10", discount: 10 });
            showToast("Coupon applied! 10% off", "success");
        } else if (couponCode.toUpperCase() === "FIRST50") {
            setAppliedCoupon({ code: "FIRST50", discount: 50 });
            showToast("Coupon applied! ₹50 off", "success");
        } else {
            showToast("Invalid coupon code", "error");
        }
        setCouponCode("");
    };

    const handleCheckout = async () => {
        const result = await checkout();
        if (result) {
            onCheckoutSuccess();
        }
    };

    const calculateSubtotal = () => {
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    };

    const calculateOriginalTotal = () => {
        return items.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0);
    };

    const calculateDiscount = () => {
        return calculateOriginalTotal() - calculateSubtotal();
    };

    const calculateCouponDiscount = () => {
        if (!appliedCoupon) return 0;
        if (appliedCoupon.code === "SAVE10") {
            return calculateSubtotal() * 0.1;
        }
        return appliedCoupon.discount;
    };

    const calculateTotal = () => {
        return calculateSubtotal() - calculateCouponDiscount();
    };

    if (loading) {
        return (
            <div className="cart-container container">
                <div className="cart-empty card glass">
                    <div className="cart-empty-icon">
                        <ShoppingCart size={80} />
                    </div>
                    <h3>Loading your cart...</h3>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="cart-container container">
                <div className="cart-header">
                    <div className="cart-title">
                        <ShoppingCart size={28} className="text-gradient" />
                        <h2 className="text-gradient">Shopping Cart</h2>
                    </div>
                    <button className="btn btn-secondary back-btn" onClick={onBack}>
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </button>
                </div>
                <div className="cart-empty card glass">
                    <div className="cart-empty-icon">
                        <ShoppingCart size={80} />
                    </div>
                    <h3>Your cart is empty!</h3>
                    <p>Looks like you haven't added anything to your cart yet. Explore our products and find something you love!</p>
                    <button className="btn btn-primary" onClick={onBack}>
                        <Package size={18} />
                        Start Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-container container">
            <div className="cart-header">
                <div className="cart-title">
                    <ShoppingCart size={28} className="text-gradient" />
                    <h2 className="text-gradient">Shopping Cart</h2>
                    <span className="cart-badge-large">{items.length} items</span>
                </div>
                <button className="btn btn-secondary back-btn" onClick={onBack}>
                    <ArrowLeft size={18} />
                    Continue Shopping
                </button>
            </div>

            <div className="cart-content">
                {/* Cart Items Section */}
                <div className="cart-items-section">
                    <div className="cart-section-header">
                        <div className="select-all">
                            <input type="checkbox" defaultChecked />
                            <span>Select all items ({items.length})</span>
                        </div>
                        <span style={{ color: "var(--color-text-muted)", fontSize: "0.85rem" }}>
                            Delivery charges may apply
                        </span>
                    </div>

                    {items.map((item, index) => (
                        <div
                            key={item.id}
                            className="cart-item card glass"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="cart-item-checkbox">
                                <input type="checkbox" defaultChecked />
                            </div>

                            <div className="cart-item-image">
                                <Package size={48} />
                                <span className="item-discount-badge">25% OFF</span>
                            </div>

                            <div className="cart-item-details">
                                <span className="cart-item-brand">{item.brand}</span>
                                <h4 className="cart-item-name">{item.name}</h4>
                                <span className="cart-item-variant">
                                    Cart ID: {item.cart_id} | Item ID: {item.item_id}
                                </span>

                                <div className="cart-item-delivery">
                                    <Truck size={16} />
                                    <span>
                                        Free delivery by <span className="delivery-date">{getDeliveryDate(item.deliveryDays)}</span>
                                    </span>
                                </div>

                                <div className="quantity-controls">
                                    <button
                                        className="qty-btn"
                                        onClick={() => handleQuantityChange(item.id, -1)}
                                        disabled={item.quantity <= 1}
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span className="qty-value">{item.quantity}</span>
                                    <button
                                        className="qty-btn"
                                        onClick={() => handleQuantityChange(item.id, 1)}
                                        disabled={item.quantity >= 10}
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>

                                <div className="cart-item-actions">
                                    <button className="item-action-btn">
                                        <Heart size={16} />
                                        Save for Later
                                    </button>
                                    <span className="action-divider" />
                                    <button
                                        className="item-action-btn remove"
                                        onClick={() => handleRemoveItem(item.id)}
                                    >
                                        <Trash2 size={16} />
                                        Remove
                                    </button>
                                    <span className="action-divider" />
                                    <button className="item-action-btn">
                                        <Share2 size={16} />
                                        Share
                                    </button>
                                </div>
                            </div>

                            <div className="cart-item-pricing">
                                <span className="price-current">
                                    ${(item.price * item.quantity).toFixed(2)}
                                </span>
                                <span className="price-original">
                                    ${(item.originalPrice * item.quantity).toFixed(2)}
                                </span>
                                <span className="price-discount">25% off</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Summary Sidebar */}
                <div className="cart-summary">
                    {/* Coupon Section */}
                    <div className="coupon-section card glass">
                        <div className="coupon-header">
                            <Tag size={18} />
                            <span>Apply Coupon</span>
                        </div>
                        <div className="coupon-input-group">
                            <input
                                type="text"
                                placeholder="Enter coupon code"
                                value={couponCode}
                                onChange={(e) => setCouponCode(e.target.value)}
                            />
                            <button className="apply-btn" onClick={handleApplyCoupon}>
                                Apply
                            </button>
                        </div>
                        {appliedCoupon && (
                            <div
                                style={{
                                    marginTop: "var(--spacing-sm)",
                                    color: "var(--color-success)",
                                    fontSize: "0.85rem",
                                }}
                            >
                                ✓ Coupon "{appliedCoupon.code}" applied
                            </div>
                        )}
                        <div
                            style={{
                                marginTop: "var(--spacing-sm)",
                                color: "var(--color-text-muted)",
                                fontSize: "0.75rem",
                            }}
                        >
                            Try: SAVE10 or FIRST50
                        </div>
                    </div>

                    {/* Price Summary */}
                    <div className="summary-card card glass">
                        <h3>Price Details</h3>

                        <div className="summary-row">
                            <span className="label">Price ({items.length} items)</span>
                            <span className="value">${calculateOriginalTotal().toFixed(2)}</span>
                        </div>

                        <div className="summary-row discount">
                            <span className="label">Discount</span>
                            <span className="value">-${calculateDiscount().toFixed(2)}</span>
                        </div>

                        {appliedCoupon && (
                            <div className="summary-row discount">
                                <span className="label">Coupon ({appliedCoupon.code})</span>
                                <span className="value">-${calculateCouponDiscount().toFixed(2)}</span>
                            </div>
                        )}

                        <div className="summary-row">
                            <span className="label">Delivery Charges</span>
                            <span className="value" style={{ color: "var(--color-success)" }}>
                                FREE
                            </span>
                        </div>

                        <div className="summary-row total">
                            <span className="label">Total Amount</span>
                            <span className="value">${calculateTotal().toFixed(2)}</span>
                        </div>

                        <div className="summary-savings">
                            <Percent size={16} style={{ marginRight: "8px" }} />
                            You'll save ${(calculateDiscount() + calculateCouponDiscount()).toFixed(2)} on this order!
                        </div>

                        <button
                            className="btn btn-success checkout-btn-large"
                            onClick={handleCheckout}
                            disabled={isLoading}
                        >
                            <CreditCard size={20} />
                            {isLoading ? "Processing..." : "Place Order"}
                        </button>

                        <div className="secure-badge">
                            <Shield size={16} />
                            <span>Safe and Secure Payments</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
