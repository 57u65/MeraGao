import React, { useContext, useEffect, useState } from "react";
import { ShieldAlert, PhoneCall, HeartPulse, User } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./Emergency.css";

const Emergency = () => {
    const { token } = useContext(AuthContext);
    const [contacts, setContacts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEmergency = async () => {
            try {
                const res = await fetch(`${API_URL}/emergency`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || "Failed to fetch emergency contacts");
                setContacts(data);
            } catch (err) {
                setError("आपातकालीन संपर्क सूची लोड करने में विफल।");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        if (token) fetchEmergency();
    }, [token]);

    return (
        <div className="emergency-container animated">
            <div className="page-header">
                <ShieldAlert size={24} className="header-icon emergency-header-icon" />
                <h2>आपातकालीन नंबर (Emergency Help)</h2>
            </div>

            {isLoading ? (
                <div className="loading-spinner">सूची लोड हो रही है...</div>
            ) : error ? (
                <div className="error-message">{error}</div>
            ) : contacts.length === 0 ? (
                <div className="empty-state">
                    <span>🚨</span>
                    <p>अभी कोई आपातकालीन नंबर उपलब्ध नहीं है।</p>
                </div>
            ) : (
                <div className="emergency-list">
                    {contacts.map((c) => (
                        <div key={c._id} className="card emergency-item-card animated">
                            <div className="emergency-info">
                                <span className="designation-label">📌 {c.designation}</span>
                                <h3 className="officer-name">{c.name}</h3>
                            </div>

                            <a href={`tel:${c.mobile}`} className="btn emergency-call-btn">
                                <PhoneCall size={18} />
                                डायल करें ({c.mobile})
                            </a>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Emergency;
