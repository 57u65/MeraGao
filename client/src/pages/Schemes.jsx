import React, { useContext, useEffect, useState } from "react";
import { Award, CheckCircle, FileText, ExternalLink, Search } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./Schemes.css";

const Schemes = () => {
    const { token } = useContext(AuthContext);
    const [schemes, setSchemes] = useState([]);
    const [filteredSchemes, setFilteredSchemes] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncSuccess, setSyncSuccess] = useState("");

    const fetchSchemes = async () => {
        try {
            const res = await fetch(`${API_URL}/schemes`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to fetch schemes");
            setSchemes(data);
            setFilteredSchemes(data);
        } catch (err) {
            setError("सरकारी योजनाएं लोड करने में विफल।");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchSchemes();
    }, [token]);

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (!value.trim()) {
            setFilteredSchemes(schemes);
        } else {
            const filtered = schemes.filter(
                (s) =>
                    s.name?.toLowerCase().includes(value.toLowerCase()) ||
                    s.description?.toLowerCase().includes(value.toLowerCase()) ||
                    s.eligibility?.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredSchemes(filtered);
        }
    };

    const handleSync = async () => {
        setIsSyncing(true);
        setSyncSuccess("");
        try {
            const res = await fetch(`${API_URL}/schemes/sync`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to sync schemes");
            setSchemes(data);
            setFilteredSchemes(data);
            setSyncSuccess("नवीनतम सरकारी योजनाएं सफलतापूर्वक अपडेट की गई हैं!");
            setTimeout(() => setSyncSuccess(""), 4000);
        } catch (err) {
            console.error(err);
            alert("योजनाएं अपडेट करने में त्रुटि आई। कृपया पुनः प्रयास करें।");
        } finally {
            setIsSyncing(false);
        }
    };

    const formatUrl = (url) => {
        if (!url) return "";
        const trimmed = url.trim();
        
        // Security check: Prevent javascript: and data: links to block XSS
        const lowerVal = trimmed.toLowerCase();
        if (lowerVal.startsWith("javascript:") || lowerVal.startsWith("data:")) {
            return "#";
        }
        
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            return trimmed;
        }
        return `https://${trimmed}`;
    };

    // Split schemes: top 3 as current (detailed cards), next 5 as past schemes (compact list)
    const currentSchemes = filteredSchemes.slice(0, 3);
    const pastSchemes = filteredSchemes.slice(3, 8);

    return (
        <div className="schemes-container animated">
            <div className="page-header">
                <Award size={24} className="header-icon schemes-header-icon" />
                <h2>सरकारी योजनाएं (Govt Schemes)</h2>
            </div>

            {/* Search and Sync Controls */}
            {!isLoading && !error && schemes.length > 0 && (
                <div className="schemes-controls-row">
                    <div className="search-wrapper flex-grow">
                        <Search className="search-icon" size={18} />
                        <input
                            type="text"
                            placeholder="योजना का नाम, विवरण या पात्रता से खोजें..."
                            value={searchTerm}
                            onChange={handleSearch}
                            className="search-input"
                        />
                    </div>
                    <button
                        onClick={handleSync}
                        disabled={isSyncing}
                        className="btn btn-primary btn-sync-schemes"
                    >
                        {isSyncing ? "खोज की जा रही है..." : "🔄 नई योजनाएं अपडेट करें"}
                    </button>
                </div>
            )}

            {syncSuccess && <div className="form-success animated fadeIn" style={{ margin: "8px 0" }}>{syncSuccess}</div>}

            {isLoading ? (
                <div className="loading-spinner">योजनाएं लोड हो रही हैं...</div>
            ) : error ? (
                <div className="error-message">{error}</div>
            ) : filteredSchemes.length === 0 ? (
                <div className="empty-state">
                    <span>🌾</span>
                    <p>{searchTerm ? "कोई मेल खाती हुई योजना नहीं मिली।" : "अभी कोई नई सरकारी योजनाएं उपलब्ध नहीं हैं।"}</p>
                </div>
            ) : (
                <div className="schemes-split-sections">
                    {/* SECTION 1: चालू योजनाएं (Current Schemes) - Top 3 */}
                    {currentSchemes.length > 0 && (
                        <div className="schemes-section">
                            <h3 className="section-title" style={{ margin: "16px 0 12px 0", color: "var(--primary)" }}>
                                ✨ चालू योजनाएं (Current Schemes)
                            </h3>
                            <div className="schemes-list">
                                {currentSchemes.map((s) => (
                                    <div key={s._id} className="card scheme-item-card animated">
                                        <h3 className="scheme-name">{s.name}</h3>
                                        <p className="scheme-description">{s.description}</p>

                                        <div className="scheme-info-block">
                                            <div className="info-sub-section">
                                                <h4 className="info-title">
                                                    <CheckCircle size={14} className="info-icon eligibility-icon" />
                                                    पात्रता (Eligibility):
                                                </h4>
                                                <p className="info-val">{s.eligibility}</p>
                                            </div>

                                            <div className="info-sub-section">
                                                <h4 className="info-title">
                                                    <FileText size={14} className="info-icon docs-icon" />
                                                    आवश्यक दस्तावेज़ (Documents Required):
                                                </h4>
                                                <p className="info-val">{s.documents}</p>
                                            </div>
                                        </div>

                                        {s.applyLink && (
                                            <a
                                                href={formatUrl(s.applyLink)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="btn btn-primary scheme-apply-btn"
                                            >
                                                आवेदन करें (Apply Now)
                                                <ExternalLink size={16} style={{ marginLeft: 6 }} />
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* SECTION 2: पिछले 5 योजनाएं (Last 5 Past Schemes) - Old 5 */}
                    {pastSchemes.length > 0 && (
                        <div className="schemes-section past-schemes-section" style={{ marginTop: 24 }}>
                            <h3 className="section-title" style={{ margin: "16px 0 12px 0", color: "var(--text-secondary)" }}>
                                📌 पिछले 5 योजनाएं (Last 5 Past Schemes)
                            </h3>
                            <div className="card compact-schemes-list-card">
                                <ul className="compact-list">
                                    {pastSchemes.map((s) => (
                                        <li key={`past-${s._id}`} className="compact-list-item-detailed">
                                            <div className="past-item-main">
                                                <span className="past-item-icon">🌱</span>
                                                <div className="past-item-info">
                                                    <h4 className="past-item-name">{s.name}</h4>
                                                    <p className="past-item-desc">{s.description}</p>
                                                </div>
                                            </div>
                                            {s.applyLink && (
                                                <a
                                                    href={formatUrl(s.applyLink)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="past-item-link"
                                                    title="आधिकारिक सरकारी पोर्टल खोलें"
                                                >
                                                    पोर्टल खोलें <ExternalLink size={12} style={{ marginLeft: 3 }} />
                                                </a>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Schemes;
