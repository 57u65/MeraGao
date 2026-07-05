import React from "react";
import { NavLink } from "react-router-dom";
import { Home, Bell, CloudSun, User } from "lucide-react";
import "./BottomNav.css";

const BottomNav = () => {
    return (
        <nav className="bottom-nav">
            <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                <Home size={22} />
                <span>मुख्य Page</span>
            </NavLink>
            <NavLink to="/notices" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                <Bell size={22} />
                <span>सूचना बोर्ड</span>
            </NavLink>
            <NavLink to="/advice" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                <CloudSun size={22} />
                <span>मौसम</span>
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                <User size={22} />
                <span>प्रोफाइल</span>
            </NavLink>
        </nav>
    );
};

export default BottomNav;
