import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Phone, Lock, Eye, EyeOff, User, MapPin } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import "./Login.css"; // Reuse Login styles with custom overrides if needed

const Register = () => {
    const { register, user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [mobile, setMobile] = useState("");
    const [password, setPassword] = useState("");
    const [village, setVillage] = useState("Dhuriya Imiliya");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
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
        setSuccess("");

        if (!name || !mobile || !password || !village) {
            setError("कृपया सभी विवरण भरें।");
            return;
        }

        if (mobile.length < 10) {
            setError("कृपया सही 10-अंकों का मोबाइल नंबर दर्ज करें।");
            return;
        }

        if (password.length < 4) {
            setError("पासवर्ड कम से कम 4 अक्षरों का होना चाहिए।");
            return;
        }

        setIsLoading(true);
        try {
            await register(name, mobile, password, village);
            setSuccess("पंजीकरण सफल रहा! अब आप लॉगिन कर सकते हैं।");
            // Redirect to login after 2 seconds
            setTimeout(() => {
                navigate("/login");
            }, 2000);
        } catch (err) {
            setError(err.message || "पंजीकरण असफल रहा। कृपया पुनः प्रयास करें।");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container animated">
            <div className="login-card" style={{ maxWidth: "450px" }}>
                <div className="login-header">
                    <span className="login-icon">🌾</span>
                    <h2 className="login-title">नया पंजीकरण</h2>
                    <p className="login-subtitle">अपना नया खाता बनाने के लिए विवरण भरें</p>
                </div>

                {error && <div className="login-error">{error}</div>}
                {success && (
                    <div 
                        className="login-error" 
                        style={{ 
                            backgroundColor: "rgba(39, 174, 96, 0.1)", 
                            color: "var(--resolved)", 
                            borderColor: "rgba(39, 174, 96, 0.2)" 
                        }}
                    >
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label className="form-label">पूरा नाम (Full Name)</label>
                        <div className="input-wrapper">
                            <User className="input-icon" size={18} />
                            <input
                                type="text"
                                placeholder="जैसे: राम सिंह"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="form-input"
                                required
                            />
                        </div>
                    </div>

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
                        <label className="form-label">गाँव (Village Name)</label>
                        <div className="input-wrapper">
                            <MapPin className="input-icon" size={18} />
                            <input
                                type="text"
                                placeholder="जैसे: Dhuriya Imiliya"
                                value={village}
                                onChange={(e) => setVillage(e.target.value)}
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
                                placeholder="सुरक्षित पासवर्ड चुनें"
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
                        {isLoading ? "पंजीकरण हो रहा है..." : "खाता बनाएं (Register)"}
                    </button>

                    <div style={{ textAlign: "center", marginTop: "16px", fontSize: "14px", color: "var(--text-secondary)" }}>
                        पहले से खाता है?{" "}
                        <Link to="/login" style={{ color: "var(--primary-light)", fontWeight: "700", textDecoration: "none" }}>
                            लॉगिन करें (Login)
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
