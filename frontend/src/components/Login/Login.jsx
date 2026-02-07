import { useState } from "react";
import { useAppContext } from "../../Context/Context";
import { User, Lock, ShoppingBag } from "lucide-react";
import "./Login.css";

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login, signup, isLoading } = useAppContext();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!username || !password) {
            setError("Please fill in all fields");
            return;
        }

        if (isLogin) {
            const result = await login(username, password);
            if (!result.success) {
                if (result.isDeviceLocked) {
                    window.alert("You cannot login on another device.");
                } else {
                    window.alert("Invalid username/password");
                }
                setError(result.error);
            }
        } else {
            const result = await signup(username, password);
            if (result.success) {
                setIsLogin(true);
                setUsername("");
                setPassword("");
            } else {
                setError(result.error);
            }
        }
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setError("");
        setUsername("");
        setPassword("");
    };

    return (
        <div className="login-container">
            <div className="login-card card glass">
                <div className="login-header">
                    <div className="login-logo">
                        <ShoppingBag size={48} color="#6c63ff" />
                    </div>
                    <h1 className="login-title text-gradient">ABCDE Ventures</h1>
                    <p className="login-subtitle">
                        {isLogin ? "Welcome back! Please login." : "Create your account"}
                    </p>
                </div>

                {error && <div className="login-error">{error}</div>}

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <div className="input-icon-wrapper">
                            <User size={18} className="input-icon" />
                            <input
                                type="text"
                                className="input form-input"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoComplete="username"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="input-icon-wrapper">
                            <Lock size={18} className="input-icon" />
                            <input
                                type="password"
                                className="input form-input"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete={isLogin ? "current-password" : "new-password"}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary login-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? "Please wait..." : isLogin ? "Login" : "Sign Up"}
                    </button>
                </form>

                <div className="login-footer">
                    <span>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                    </span>
                    <button onClick={toggleMode}>
                        {isLogin ? "Sign Up" : "Login"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
