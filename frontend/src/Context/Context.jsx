import { createContext, useState, useContext as useReactContext, useEffect } from "react";
import axios from "axios";

export const AppContext = createContext();

const API_URL = "https://abcde-backend-1b8g.onrender.com";

export const AppContextProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token") || null);
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState(null);

    // Configure axios defaults
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common["Authorization"];
        }
    }, [token]);

    // Check if token is valid on mount
    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const login = async (username, password) => {
        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}/users/login`, {
                username,
                password,
            });
            const { token: newToken, user: userData } = response.data;
            setToken(newToken);
            setUser(userData);
            localStorage.setItem("token", newToken);
            localStorage.setItem("user", JSON.stringify(userData));
            showToast("Login successful!", "success");
            return { success: true };
        } catch (err) {
            const error = err.response?.data?.error || "Login failed";
            const code = err.response?.data?.code;
            if (err.response?.status === 403 || code === "ALREADY_LOGGED_IN") {
                return {
                    success: false,
                    error: "You cannot login on another device.",
                    isDeviceLocked: true,
                };
            }
            return { success: false, error };
        } finally {
            setIsLoading(false);
        }
    };

    const signup = async (username, password) => {
        setIsLoading(true);
        try {
            await axios.post(`${API_URL}/users`, { username, password });
            showToast("Account created! Please login.", "success");
            return { success: true };
        } catch (err) {
            const error = err.response?.data?.error || "Signup failed";
            return { success: false, error };
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        try {
            await axios.post(`${API_URL}/users/logout`);
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            setToken(null);
            setUser(null);
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            delete axios.defaults.headers.common["Authorization"];
            showToast("Logged out successfully", "success");
            setIsLoading(false);
        }
    };

    const getItems = async () => {
        try {
            const response = await axios.get(`${API_URL}/items`);
            return response.data;
        } catch (err) {
            console.error("Get items error:", err);
            return [];
        }
    };

    const addToCart = async (itemId) => {
        try {
            const response = await axios.post(`${API_URL}/carts`, { item_id: itemId });
            showToast("Item added to cart!", "success");
            return response.data;
        } catch (err) {
            const error = err.response?.data?.error || "Failed to add to cart";
            showToast(error, "error");
            return null;
        }
    };

    const getMyCart = async () => {
        try {
            const response = await axios.get(`${API_URL}/carts/me`);
            return response.data;
        } catch (err) {
            console.error("Get cart error:", err);
            return { cart: null, items: [] };
        }
    };

    const checkout = async () => {
        try {
            const response = await axios.post(`${API_URL}/orders`);
            showToast("Order placed successfully!", "success");
            return response.data;
        } catch (err) {
            const error = err.response?.data?.error || "Checkout failed";
            showToast(error, "error");
            return null;
        }
    };

    const getMyOrders = async () => {
        try {
            const response = await axios.get(`${API_URL}/orders/me`);
            return response.data;
        } catch (err) {
            console.error("Get orders error:", err);
            return [];
        }
    };

    const value = {
        user,
        token,
        isLoading,
        toast,
        showToast,
        login,
        signup,
        logout,
        getItems,
        addToCart,
        getMyCart,
        checkout,
        getMyOrders,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    return useReactContext(AppContext);
};