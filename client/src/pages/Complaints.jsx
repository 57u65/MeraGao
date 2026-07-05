import React, { useContext, useEffect, useState } from "react";
import { 
    MessageSquare, 
    Plus, 
    Send, 
    Calendar, 
    AlertCircle, 
    Search, 
    X, 
    CheckCircle, 
    Clock, 
    Activity 
} from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./Complaints.css";

const Complaints = () => {
    const { token } = useContext(AuthContext);
    const [complaints, setComplaints] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    
    // Form fields
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const categories = [
        "बिजली (Electricity)",
        "पानी आपूर्ति (Water Supply)",
        "सड़क व नाली (Roads & Drains)",
        "सफाई व कचरा (Sanitation & Waste)",
        "सरकारी योजना (Government Schemes)",
        "अन्य (Other)",
    ];

    const fetchMyComplaints = async () => {
        try {
            const res = await fetch(`${API_URL}/complaints/my`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to fetch complaints");
            // Sort by latest first
            const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setComplaints(sorted);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchMyComplaints();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!title.trim() || title.trim().length < 4) {
            setError("कृपया एक स्पष्ट शीर्षक लिखें (कम से कम 4 अक्षर)।");
            return;
        }

        if (!category) {
            setError("कृपया शिकायत की श्रेणी चुनें।");
            return;
        }

        if (!description || description.trim().length < 10) {
            setError("कृपया शिकायत का विवरण विस्तार से लिखें (कम से कम 10 अक्षर)।");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch(`${API_URL}/complaints`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ title, category, description }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Submission failed");

            setSuccess("आपकी शिकायत सफलतापूर्वक दर्ज कर ली गई है!");
            setTitle("");
            setCategory("");
            setDescription("");
            
            // Auto close form after 1.5 seconds success feedback
            setTimeout(() => {
                setShowForm(false);
                setSuccess("");
            }, 1500);

            fetchMyComplaints(); // Refresh list
        } catch (err) {
            setError(err.message || "शिकायत दर्ज करने में विफल। कृपया पुनः प्रयास करें।");
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString("hi-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getStatusDetails = (status) => {
        switch (status) {
            case "Resolved":
                return { label: "हल किया गया (Resolved)", class: "resolved", icon: <CheckCircle size={12} style={{ marginRight: 4 }} /> };
            case "In Progress":
                return { label: "कार्य जारी (In Progress)", class: "in-progress", icon: <Activity size={12} style={{ marginRight: 4 }} /> };
            default:
                return { label: "लंबित (Pending)", class: "pending", icon: <Clock size={12} style={{ marginRight: 4 }} /> };
        }
    };

    const filteredComplaints = complaints.filter(
        (c) =>
            c.category.toLowerCase().includes(search.toLowerCase()) ||
            (c.title && c.title.toLowerCase().includes(search.toLowerCase())) ||
            c.description.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="complaints-container animated">
            <div className="page-header-row">
                <div className="page-header">
                    <MessageSquare size={24} className="header-icon complaint-icon" />
                    <h2>शिकायत निवारण (Complaints)</h2>
                </div>
                <button 
                    className={`btn-add-complaint ${showForm ? "active" : ""}`} 
                    onClick={() => setShowForm(!showForm)}
                    title={showForm ? "बंद करें" : "नई शिकायत"}
                >
                    {showForm ? <X size={20} /> : <Plus size={20} />}
                </button>
            </div>

            {/* Toggle form */}
            {showForm && (
                <div className="card complaint-form-card animated">
                    <h3 className="form-title">नई शिकायत दर्ज करें</h3>
                    {error && <div className="form-error-alert">{error}</div>}
                    {success && <div className="form-success-alert">{success}</div>}

                    <form onSubmit={handleSubmit} className="complaint-form">
                        <div className="form-group">
                            <label className="form-label">शिकायत का शीर्षक (Title)</label>
                            <input
                                type="text"
                                placeholder="जैसे: वार्ड 3 में बिजली गुल है, नल से गंदा पानी..."
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="form-input"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">शिकायत की श्रेणी (Category)</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="form-select"
                                required
                            >
                                <option value="">-- श्रेणी चुनें --</option>
                                {categories.map((cat, idx) => (
                                    <option key={idx} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">शिकायत का विवरण (Description)</label>
                            <textarea
                                placeholder="कृपया समस्या का पूरा विवरण, स्थान व लैंडमार्क विस्तार से लिखें..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="form-textarea"
                                rows="4"
                                required
                            />
                        </div>

                        <button type="submit" disabled={isSubmitting} className="btn btn-primary submit-btn">
                            <Send size={16} style={{ marginRight: 6 }} />
                            {isSubmitting ? "दर्ज हो रहा है..." : "शिकायत भेजें (Submit)"}
                        </button>
                    </form>
                </div>
            )}

            {/* Search Box */}
            {!isLoading && complaints.length > 0 && (
                <div className="search-box-container">
                    <Search className="search-box-icon" size={18} />
                    <input
                        type="text"
                        placeholder="शिकायत खोजें (उदा: बिजली, पानी)..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="search-box-input"
                    />
                </div>
            )}

            {/* List past complaints */}
            <h3 className="section-title">आपकी शिकायत सूची</h3>

            {isLoading ? (
                <div className="loading-spinner">लोड हो रहा है...</div>
            ) : complaints.length === 0 ? (
                <div className="empty-state">
                    <span>📝</span>
                    <p>आपने अभी तक कोई शिकायत दर्ज नहीं की है।</p>
                </div>
            ) : filteredComplaints.length === 0 ? (
                <div className="empty-state">
                    <span>🔍</span>
                    <p>खोजे गए शब्द से कोई शिकायत नहीं मिली।</p>
                </div>
            ) : (
                <div className="complaints-list">
                    {filteredComplaints.map((c) => {
                        const statusInfo = getStatusDetails(c.status);
                        return (
                            <div key={c._id} className="card complaint-item-card animated">
                                <div className="complaint-item-header">
                                    <span className={`badge-status status-${statusInfo.class}`}>
                                        {statusInfo.icon}
                                        {statusInfo.label}
                                    </span>
                                    <span className="complaint-date">
                                        <Calendar size={12} style={{ marginRight: 4 }} />
                                        {formatDate(c.createdAt)}
                                    </span>
                                </div>

                                <div className="complaint-title-row">
                                    <h4 className="complaint-title">{c.title || "शीर्षक उपलब्ध नहीं"}</h4>
                                    <span className="complaint-category-tag">{c.category}</span>
                                </div>
                                
                                <p className="complaint-description">{c.description}</p>

                                {/* Admin response details if resolved/updated */}
                                {c.adminResponse && (
                                    <div className="admin-reply-box">
                                        <div className="reply-header">
                                            <AlertCircle size={14} className="reply-icon" />
                                            <span>पंचायत / व्यवस्थापक का समाधान विवरण:</span>
                                        </div>
                                        <p className="reply-text">{c.adminResponse}</p>
                                        {c.expectedResolutionDate && (
                                            <div className="resolution-date">
                                                <Calendar size={12} style={{ marginRight: 4 }} />
                                                कार्य पूर्णता की तिथि: {formatDate(c.expectedResolutionDate)}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Complaints;
