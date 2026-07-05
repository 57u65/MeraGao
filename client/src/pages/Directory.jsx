import React, { useContext, useEffect, useState } from "react";
import { BookOpen, Search, Phone, MapPin, Briefcase } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./Directory.css";

const Directory = () => {
    const { token } = useContext(AuthContext);
    const [contacts, setContacts] = useState([]);
    const [filteredContacts, setFilteredContacts] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchContacts = async () => {
            try {
                const res = await fetch(`${API_URL}/directory`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || "Failed to fetch directory");
                setContacts(data);
                setFilteredContacts(data);
            } catch (err) {
                setError("निर्देशिका सूची लोड करने में विफल।");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        if (token) fetchContacts();
    }, [token]);

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (!value.trim()) {
            setFilteredContacts(contacts);
        } else {
            const filtered = contacts.filter(
                (c) =>
                    c.name.toLowerCase().includes(value.toLowerCase()) ||
                    c.profession.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredContacts(filtered);
        }
    };

    const formatAddress = (address) => {
        if (!address) return "";
        return address
            .replace(/dhuriya imliya/gi, "धुरिया इमिलिया")
            .replace(/dhuriya imiliya/gi, "धुरिया इमिलिया")
            .replace(/धुरिया इमलीया/g, "धुरिया इमिलिया");
    };

    return (
        <div className="directory-container animated">
            <div className="page-header">
                <BookOpen size={24} className="header-icon directory-icon" />
                <h2>ग्राम निर्देशिका (Village Directory)</h2>
            </div>

            {/* Search filter */}
            <div className="search-wrapper">
                <Search className="search-icon" size={18} />
                <input
                    type="text"
                    placeholder="नाम या काम से खोजें (e.g. प्लंबर/लोहार/डॉक्टर)"
                    value={searchTerm}
                    onChange={handleSearch}
                    className="search-input"
                />
            </div>

            {isLoading ? (
                <div className="loading-spinner">सूची लोड हो रही है...</div>
            ) : error ? (
                <div className="error-message">{error}</div>
            ) : filteredContacts.length === 0 ? (
                <div className="empty-state">
                    <span>🔍</span>
                    <p>कोई संपर्क विवरण नहीं मिला।</p>
                </div>
            ) : (
                <div className="directory-list">
                    {filteredContacts.map((c) => (
                        <div key={c._id} className="card contact-item-card animated">
                            <div className="contact-main">
                                <h3 className="contact-name">{c.name}</h3>
                                
                                <div className="contact-detail">
                                    <Briefcase size={14} className="detail-icon" />
                                    <span>पेशा: <strong>{c.profession}</strong></span>
                                </div>

                                <div className="contact-detail">
                                    <MapPin size={14} className="detail-icon" />
                                    <span>पता: {formatAddress(c.address)}</span>
                                </div>
                            </div>

                            <a href={`tel:${c.mobile}`} className="btn btn-primary contact-call-btn">
                                <Phone size={16} />
                                कॉल करें ({c.mobile})
                            </a>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Directory;
