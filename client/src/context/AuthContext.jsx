import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem("mg_token");
        const storedUser = localStorage.getItem("mg_user");
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (mobile, password) => {
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ mobile, password }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Login failed");
            }

            const userData = {
                _id: data._id,
                name: data.name,
                mobile: data.mobile,
                role: data.role,
                village: data.village || "",
                profilePic: data.profilePic || "",
            };

            setUser(userData);
            setToken(data.token);
            localStorage.setItem("mg_token", data.token);
            localStorage.setItem("mg_user", JSON.stringify(userData));
            return userData;
        } catch (error) {
            throw error;
        }
    };

    const register = async (name, mobile, password, village) => {
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name, mobile, password, village }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Registration failed");
            }
            return data;
        } catch (error) {
            throw error;
        }
    };

    const updateProfile = async (formData) => {
        try {
            const res = await fetch(`${API_URL}/auth/profile`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Profile update failed");
            }

            const updatedUserData = {
                ...user,
                name: data.name,
                village: data.village,
                profilePic: data.profilePic,
            };

            setUser(updatedUserData);
            localStorage.setItem("mg_user", JSON.stringify(updatedUserData));
            return updatedUserData;
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("mg_token");
        localStorage.removeItem("mg_user");
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout, register, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
};
