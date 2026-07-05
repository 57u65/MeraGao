import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Notices from "./pages/Notices";
import Complaints from "./pages/Complaints";
import WeatherAdvice from "./pages/WeatherAdvice";
import CropDiagnosis from "./pages/CropDiagnosis";
import AdminDashboard from "./pages/AdminDashboard";
import Directory from "./pages/Directory";
import Emergency from "./pages/Emergency";
import Schemes from "./pages/Schemes";
import Profile from "./pages/Profile";

// Layout
import Layout from "./components/Layout";

// Protected Route Component for Farmers/All Users
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="loading-spinner">लोड हो रहा है...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Layout>{children}</Layout>;
};

// Protected Route Component for Admins
const AdminRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="loading-spinner">लोड हो रहा है...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const isAdmin = user.role === "admin" || user.role === "superadmin";
    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return <Layout>{children}</Layout>;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Farmer/Standard User Routes */}
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/notices"
                        element={
                            <ProtectedRoute>
                                <Notices />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/complaints"
                        element={
                            <ProtectedRoute>
                                <Complaints />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/advice"
                        element={
                            <ProtectedRoute>
                                <WeatherAdvice />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/diagnosis"
                        element={
                            <ProtectedRoute>
                                <CropDiagnosis />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/directory"
                        element={
                            <ProtectedRoute>
                                <Directory />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/emergency"
                        element={
                            <ProtectedRoute>
                                <Emergency />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/schemes"
                        element={
                            <ProtectedRoute>
                                <Schemes />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Specific Routes */}
                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <AdminDashboard />
                            </AdminRoute>
                        }
                    />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
