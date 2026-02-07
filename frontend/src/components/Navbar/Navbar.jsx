import { useState, useEffect } from "react";
import { useAppContext } from "../../Context/Context";
import {
    ShoppingBag,
    ShoppingCart,
    ClipboardList,
    LogOut,
    CreditCard,
    User,
    Package,
} from "lucide-react";
import "./Navbar.css";

const Navbar = ({ onNavigate, currentPage }) => {
    const { user, logout, getMyCart, checkout, isLoading } = useAppContext();
    const [cartCount, setCartCount] = useState(0);

    const fetchCartCount = async () => {
        const cartData = await getMyCart();
        setCartCount(cartData.items?.length || 0);
    };

    useEffect(() => {
        fetchCartCount();
        // Refresh cart count every 2 seconds
        const interval = setInterval(fetchCartCount, 2000);
        return () => clearInterval(interval);
    }, []);

    const handleViewCart = () => {
        onNavigate("cart");
    };

    const handleViewOrders = () => {
        onNavigate("orders");
    };

    const handleViewItems = () => {
        onNavigate("items");
    };

    const handleCheckout = async () => {
        const cartData = await getMyCart();
        if (!cartData.items || cartData.items.length === 0) {
            window.alert("Your cart is empty! Add items before checkout.");
            return;
        }

        const result = await checkout();
        if (result) {
            setCartCount(0);
            onNavigate("items");
        }
    };

    const handleLogout = async () => {
        await logout();
    };

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <div className="navbar-brand">
                    <div
                        className="navbar-logo text-gradient"
                        onClick={handleViewItems}
                        style={{ cursor: 'pointer' }}
                    >
                        <ShoppingBag size={28} />
                        <span>ABCDE Ventures</span>
                    </div>
                    <div className="navbar-user">
                        <User size={16} />
                        <span>{user?.username}</span>
                    </div>
                </div>

                <div className="navbar-actions">
                    <button
                        className={`btn ${currentPage === 'items' ? 'btn-primary' : 'btn-secondary'} navbar-btn`}
                        onClick={handleViewItems}
                    >
                        <Package size={18} />
                        Shop
                    </button>

                    <button
                        className={`btn ${currentPage === 'cart' ? 'btn-primary' : 'btn-secondary'} navbar-btn`}
                        onClick={handleViewCart}
                    >
                        <ShoppingCart size={18} />
                        Cart
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </button>

                    <button
                        className={`btn ${currentPage === 'orders' ? 'btn-primary' : 'btn-secondary'} navbar-btn`}
                        onClick={handleViewOrders}
                    >
                        <ClipboardList size={18} />
                        Orders
                    </button>

                    <button
                        className="btn btn-success navbar-btn checkout-btn"
                        onClick={handleCheckout}
                        disabled={isLoading || cartCount === 0}
                    >
                        <CreditCard size={18} />
                        Checkout
                    </button>

                    <button
                        className="btn btn-danger navbar-btn"
                        onClick={handleLogout}
                        disabled={isLoading}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
