import React, { useContext, useEffect, useState } from "react";
import { Bell, Download, Calendar, Search } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./Notices.css";

const Notices = () => {
    const { token } = useContext(AuthContext);
    const [notices, setNotices] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchNotices = async () => {
            try {
                const res = await fetch(`${API_URL}/notices`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || "Failed to fetch notices");
                // Sort notices by date descending to make sure index 0 is truly the latest
                const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setNotices(sorted);
            } catch (err) {
                setError("सूचनाएं लोड करने में विफल।");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        if (token) fetchNotices();
    }, [token]);

    const formatDate = (dateStr) => {
        const options = { year: "numeric", month: "long", day: "numeric" };
        return new Date(dateStr).toLocaleDateString("hi-IN", options);
    };

    const filteredNotices = notices.filter(
        (notice) =>
            notice.title.toLowerCase().includes(search.toLowerCase()) ||
            notice.description.toLowerCase().includes(search.toLowerCase())
    );

    const backendBaseUrl = API_URL.replace("/api", "");

    return (
        <div className="notices-container animated">
            <div className="page-header">
                <Bell size={24} className="header-icon notice-icon" />
                <h2>सरकारी सूचना बोर्ड (Notice Board)</h2>
            </div>

            {/* 2. Search Notice Input */}
            {!isLoading && !error && notices.length > 0 && (
                <div className="search-box-container">
                    <Search className="search-box-icon" size={18} />
                    <input
                        type="text"
                        placeholder="सूचना खोजें..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="search-box-input"
                    />
                </div>
            )}

            {isLoading ? (
                <div className="loading-spinner">लोड हो रहा है...</div>
            ) : error ? (
                <div className="error-message">{error}</div>
            ) : notices.length === 0 ? (
                <div className="empty-state">
                    <span>📢</span>
                    <p>अभी कोई नई सूचना उपलब्ध नहीं है।</p>
                </div>
            ) : filteredNotices.length === 0 ? (
                <div className="empty-state">
                    <span>🔍</span>
                    <p>खोजे गए शब्द से कोई सूचना नहीं मिली।</p>
                </div>
            ) : (
                <div className="notices-list">
                    {filteredNotices.map((notice, index) => (
                        <div 
                            key={notice._id} 
                            className={`card notice-item-card ${index === 0 && search === "" ? "latest-notice-card" : ""}`}
                        >
                            <div className="notice-meta">
                                <span className="notice-date">
                                    <Calendar size={14} />
                                    {formatDate(notice.createdAt)}
                                </span>
                                
                                {/* 1. Latest Notice Highlight */}
                                {index === 0 && search === "" && (
                                    <span className="latest-badge">
                                        🔥 नई सूचना
                                    </span>
                                )}
                            </div>
                            <h3 className="notice-title">{notice.title}</h3>
                            <p className="notice-description">{notice.description}</p>
                            
                            {/* Image Preview Bug Fix */}
                            {notice.file && notice.file.match(/\.(jpg|jpeg|png|webp|gif)$/i) && (
                                <img
                                    src={`${backendBaseUrl}/${notice.file}`}
                                    alt="Notice attachment"
                                    className="notice-image"
                                />
                            )}
                            
                            {notice.file && (
                                <a
                                    href={`${backendBaseUrl}/${notice.file}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-secondary notice-file-btn"
                                >
                                    <Download size={16} />
                                    संलग्न फ़ाइल देखें (Download File)
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notices;
