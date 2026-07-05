import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Phone, Lock, Eye, EyeOff } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import "./Login.css";

const Login = () => {
    const { login, user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [mobile, setMobile] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            if (user.role === "admin" || user.role === "superadmin") {
                navigate("/admin");
            } else {
                navigate("/");
            }
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!mobile || !password) {
            setError("कृपया सभी विवरण भरें।");
            return;
        }

        if (mobile.length < 10) {
            setError("कृपया सही 10-अंकों का मोबाइल नंबर दर्ज करें।");
            return;
        }

        setIsLoading(true);
        try {
            const loggedInUser = await login(mobile, password);
            if (loggedInUser.role === "admin" || loggedInUser.role === "superadmin") {
                navigate("/admin");
            } else {
                navigate("/");
            }
        } catch (err) {
            setError(err.message || "लॉगिन असफल रहा। कृपया पुनः प्रयास करें।");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container animated">
            <div className="login-card">
                <div className="login-header">
                    <span className="login-icon">🌾</span>
                    <h2 className="login-title">अपना गाँव</h2>
                    <p className="login-subtitle">Dhuriya Imiliya में आपका स्वागत है</p>
                </div>

                {error && <div className="login-error">{error}</div>}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label className="form-label">मोबाइल नंबर (Mobile Number)</label>
                        <div className="input-wrapper">
                            <Phone className="input-icon" size={18} />
                            <input
                                type="tel"
                                maxLength="10"
                                placeholder="जैसे: 9876543210"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                                className="form-input"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">पासवर्ड (Password)</label>
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={18} />
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="अपना पासवर्ड डालें"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="form-input"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="password-toggle-btn"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" disabled={isLoading} className="btn btn-primary login-submit-btn">
                        {isLoading ? "कृपया प्रतीक्षा करें..." : "लॉगिन करें (Login)"}
                    </button>

                    <div style={{ textAlign: "center", marginTop: "16px", fontSize: "14px", color: "var(--text-secondary)" }}>
                        खाता नहीं है?{" "}
                        <Link to="/register" style={{ color: "var(--primary-light)", fontWeight: "700", textDecoration: "none" }}>
                            नया खाता बनाएं (Register)
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
