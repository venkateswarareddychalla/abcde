import { useState, useEffect } from "react";
import { useAppContext } from "../../Context/Context";
import { Package, Plus, Loader } from "lucide-react";
import "./ItemList.css";

const ItemList = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const { getItems, addToCart } = useAppContext();

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        setLoading(true);
        const fetchedItems = await getItems();
        setItems(fetchedItems);
        setLoading(false);
    };

    const handleAddToCart = async (item) => {
        await addToCart(item.id);
    };

    if (loading) {
        return (
            <div className="items-loading">
                <Loader size={40} className="animate-spin" />
                <p>Loading items...</p>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="items-empty">
                <Package size={60} />
                <p>No items available</p>
            </div>
        );
    }

    return (
        <div className="items-container container">
            <div className="items-header">
                <h2 className="items-title text-gradient">Shop Our Products</h2>
                <p className="items-subtitle">Click on any item to add it to your cart</p>
            </div>

            <div className="items-grid">
                {items.map((item, index) => (
                    <div
                        key={item.id}
                        className="item-card card"
                        onClick={() => handleAddToCart(item)}
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        <div className="item-image">
                            <Package size={60} className="item-icon" />
                        </div>
                        <div className="item-content">
                            <h3 className="item-name">{item.name}</h3>
                            <p className="item-price">${item.price?.toFixed(2)}</p>
                            <span className={`item-status ${item.status}`}>
                                {item.status}
                            </span>
                            <button className="btn btn-primary item-add-btn">
                                <Plus size={18} />
                                Add to Cart
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ItemList;
