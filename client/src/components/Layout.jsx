import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LogOut, ShieldAlert, ArrowLeft } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import BottomNav from "./BottomNav";
import "./Layout.css";

const Layout = ({ children }) => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const isAdmin = user && (user.role === "admin" || user.role === "superadmin");
    const showBackButton = location.pathname !== "/";

    const formatVillageName = (v) => {
        if (!v) return "गाँव";
        const val = v.trim().toLowerCase();
        if (val === "dhuriya imiliya" || val === "dhuriya imliya" || val === "dhuriyaimiliya" || val === "धुरिया इमिलिया") {
            return "धुरिया इमिलिया";
        }
        return v;
    };

    return (
        <div className="app-layout">
            <header className="app-header">
                <div className="header-logo-section">
                    {showBackButton && (
                        <button className="back-btn" onClick={() => navigate(-1)} title="पीछे जाएं">
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <span className="logo-emoji">🌾</span>
                    <h1 className="logo-title">अपना गाँव</h1>
                    {!isOnline && (
                        <span className="offline-badge">Offline Mode</span>
                    )}
                </div>
                
                <div className="header-actions">
                    {user && (
                        <div className="user-info">
                            <span className="username">{user.name}</span>
                            <span className="village-badge">{formatVillageName(user.village)}</span>
                        </div>
                    )}

                    {isAdmin && (
                        <Link to="/admin" className="admin-toggle-btn" title="Admin Panel">
                            <ShieldAlert size={20} />
                        </Link>
                    )}

                    <button className="logout-btn" onClick={handleLogout} title="Log Out">
                        <LogOut size={20} />
                    </button>
                </div>
            </header>

            <main className="app-content-viewport">
                <div className="viewport-inner">
                    {children}
                </div>
            </main>

            <BottomNav />
        </div>
    );
};

export default Layout;
