import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Users, MessageSquare, Bell, Sprout, Send, CheckCircle2, ChevronRight, Activity, Calendar, Award, BookOpen, ShieldAlert, Plus } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./AdminDashboard.css";

const AdminDashboard = () => {
    const { token, user } = useContext(AuthContext);
    
    // State
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalComplaints: 0,
        pendingComplaints: 0,
        resolvedComplaints: 0,
        totalNotices: 0,
        totalSchemes: 0,
    });
    
    const [notices, setNotices] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [diagnoses, setDiagnoses] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [activeTab, setActiveTab] = useState("stats"); // stats | notice | complaint | krishi | database | superadmin
    const [activeDbSubTab, setActiveDbSubTab] = useState("scheme"); // scheme | directory | emergency

    // Superadmin Promotion Form states
    const [selectedUserToEdit, setSelectedUserToEdit] = useState(null);
    const [newRole, setNewRole] = useState("user");
    const [newVillage, setNewVillage] = useState("");
    const [roleSuccess, setRoleSuccess] = useState("");
    const [roleError, setRoleError] = useState("");

    const [isLoading, setIsLoading] = useState(true);

    // Form: Notice posting
    const [noticeTitle, setNoticeTitle] = useState("");
    const [noticeDesc, setNoticeDesc] = useState("");
    const [noticeError, setNoticeError] = useState("");
    const [noticeSuccess, setNoticeSuccess] = useState("");

    // Form: Complaint updating
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [complaintReply, setComplaintReply] = useState("");
    const [complaintStatus, setComplaintStatus] = useState("Pending");
    const [resolutionDate, setResolutionDate] = useState("");
    
    // Form: Diagnosis updating
    const [selectedDiagnosis, setSelectedDiagnosis] = useState(null);
    const [cropName, setCropName] = useState("");
    const [disease, setDisease] = useState("");
    const [medicine, setMedicine] = useState("");
    const [fertilizer, setFertilizer] = useState("");
    const [advice, setAdvice] = useState("");
    const [diagnosisStatus, setDiagnosisStatus] = useState("Pending");

    // Form: Add Government Scheme
    const [schemeName, setSchemeName] = useState("");
    const [schemeDesc, setSchemeDesc] = useState("");
    const [schemeElig, setSchemeElig] = useState("");
    const [schemeDocs, setSchemeDocs] = useState("");
    const [schemeLink, setSchemeLink] = useState("");
    
    // Form: Add Directory Contact
    const [dirName, setDirName] = useState("");
    const [dirProf, setDirProf] = useState("");
    const [dirMobile, setDirMobile] = useState("");
    const [dirAddr, setDirAddr] = useState("");

    // Form: Add Emergency Contact
    const [emName, setEmName] = useState("");
    const [emDesg, setEmDesg] = useState("");
    const [emMobile, setEmMobile] = useState("");

    // Success/Error states for database additions
    const [dbSuccess, setDbSuccess] = useState("");
    const [dbError, setDbError] = useState("");

    const fetchAllData = async () => {
        setIsLoading(true);
        try {
            const statsRes = await fetch(`${API_URL}/dashboard`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const statsData = await statsRes.json();
            setStats(statsData);

            const noticesRes = await fetch(`${API_URL}/notices`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setNotices(await noticesRes.json());

            const complaintsRes = await fetch(`${API_URL}/complaints`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setComplaints(await complaintsRes.json());

            const diagnosesRes = await fetch(`${API_URL}/krishi`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setDiagnoses(await diagnosesRes.json());

            // If superadmin, load all users for role allocation
            if (user && user.role === "superadmin") {
                const usersRes = await fetch(`${API_URL}/auth/users`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (usersRes.ok) {
                    setAllUsers(await usersRes.json());
                }
            }
        } catch (error) {
            console.error("Failed to load admin data", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchAllData();
    }, [token, user]);

    const handleNoticeSubmit = async (e) => {
        e.preventDefault();
        setNoticeError("");
        setNoticeSuccess("");

        try {
            const res = await fetch(`${API_URL}/notices`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ title: noticeTitle, description: noticeDesc }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Posting notice failed");

            setNoticeSuccess("सूचना सफलतापूर्वक प्रसारित हो गई है!");
            setNoticeTitle("");
            setNoticeDesc("");
            fetchAllData();
        } catch (error) {
            setNoticeError(error.message || "सूचना सबमिट करने में विफलता।");
        }
    };

    const handleComplaintUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/complaints/${selectedComplaint._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    status: complaintStatus,
                    adminResponse: complaintReply,
                    expectedResolutionDate: resolutionDate || undefined,
                }),
            });

            if (!res.ok) throw new Error("Failed to update complaint");
            
            setSelectedComplaint(null);
            setComplaintReply("");
            setResolutionDate("");
            fetchAllData();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleDiagnosisUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/krishi/${selectedDiagnosis._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    cropName,
                    disease,
                    medicine,
                    fertilizer,
                    advice,
                    status: diagnosisStatus,
                }),
            });

            if (!res.ok) throw new Error("Failed to update crop diagnosis");

            setSelectedDiagnosis(null);
            setCropName("");
            setDisease("");
            setMedicine("");
            setFertilizer("");
            setAdvice("");
            fetchAllData();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleRoleUpdate = async (e) => {
        e.preventDefault();
        setRoleError("");
        setRoleSuccess("");

        try {
            const res = await fetch(`${API_URL}/auth/users/${selectedUserToEdit._id}/role`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    role: newRole,
                    village: newVillage,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "भूमिका बदलने में विफलता।");

            setRoleSuccess("यूज़र की भूमिका और गाँव सफलतापूर्वक बदल दिया गया है!");
            setSelectedUserToEdit(null);
            setNewRole("user");
            setNewVillage("");
            fetchAllData();
        } catch (error) {
            setRoleError(error.message);
        }
    };

    // Database creations handlers
    const handleAddScheme = async (e) => {
        e.preventDefault();
        setDbError("");
        setDbSuccess("");

        try {
            const res = await fetch(`${API_URL}/schemes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: schemeName,
                    description: schemeDesc,
                    eligibility: schemeElig,
                    documents: schemeDocs,
                    applyLink: schemeLink,
                }),
            });
            if (!res.ok) throw new Error("योजना जोड़ने में विफलता।");
            
            setDbSuccess("नई सरकारी योजना सफलतापूर्वक जोड़ दी गई है!");
            setSchemeName("");
            setSchemeDesc("");
            setSchemeElig("");
            setSchemeDocs("");
            setSchemeLink("");
            fetchAllData();
        } catch (err) {
            setDbError(err.message);
        }
    };

    const handleAddDirectory = async (e) => {
        e.preventDefault();
        setDbError("");
        setDbSuccess("");

        try {
            const res = await fetch(`${API_URL}/directory`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: dirName,
                    profession: dirProf,
                    mobile: dirMobile,
                    address: dirAddr,
                }),
            });
            if (!res.ok) throw new Error("निर्देशिका में जोड़ने में विफलता।");

            setDbSuccess("ग्राम निर्देशिका में नया संपर्क जोड़ दिया गया है!");
            setDirName("");
            setDirProf("");
            setDirMobile("");
            setDirAddr("");
            fetchAllData();
        } catch (err) {
            setDbError(err.message);
        }
    };

    const handleAddEmergency = async (e) => {
        e.preventDefault();
        setDbError("");
        setDbSuccess("");

        try {
            const res = await fetch(`${API_URL}/emergency`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: emName,
                    designation: emDesg,
                    mobile: emMobile,
                }),
            });
            if (!res.ok) throw new Error("आपातकालीन संपर्क जोड़ने में विफलता।");

            setDbSuccess("नया आपातकालीन संपर्क जोड़ दिया गया है!");
            setEmName("");
            setEmDesg("");
            setEmMobile("");
            fetchAllData();
        } catch (err) {
            setDbError(err.message);
        }
    };

    const selectComplaintForEdit = (c) => {
        setSelectedComplaint(c);
        setComplaintStatus(c.status);
        setComplaintReply(c.adminResponse || "");
        setResolutionDate(c.expectedResolutionDate ? c.expectedResolutionDate.split("T")[0] : "");
    };

    const selectDiagnosisForEdit = (d) => {
        setSelectedDiagnosis(d);
        setCropName(d.cropName || "");
        setDisease(d.disease || "");
        setMedicine(d.medicine || "");
        setFertilizer(d.fertilizer || "");
        setAdvice(d.advice || "");
        setDiagnosisStatus(d.status || "Pending");
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString("hi-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="admin-container animated">
            <div className="admin-banner">
                <Shield size={24} className="banner-icon admin-icon" />
                <h2>
                    {user?.role === "superadmin" 
                        ? "MeraGaon सुपर-एडमिन पैनल (Superadmin Panel)" 
                        : user?.village 
                            ? `${user.village} ग्राम प्रधान पैनल (Mukhiya Portal)` 
                            : "MeraGaon प्रशासनिक पैनल (Admin Portal)"}
                </h2>
            </div>

            {/* Navigation Tabs */}
            <div className="admin-tabs">
                <button
                    onClick={() => setActiveTab("stats")}
                    className={`tab-btn ${activeTab === "stats" ? "active" : ""}`}
                >
                    सांख्यिकी
                </button>
                <button
                    onClick={() => setActiveTab("notice")}
                    className={`tab-btn ${activeTab === "notice" ? "active" : ""}`}
                >
                    सूचना भेजें
                </button>
                <button
                    onClick={() => setActiveTab("complaint")}
                    className={`tab-btn ${activeTab === "complaint" ? "active" : ""}`}
                >
                    शिकायत ({stats.pendingComplaints})
                </button>
                <button
                    onClick={() => setActiveTab("krishi")}
                    className={`tab-btn ${activeTab === "krishi" ? "active" : ""}`}
                >
                    कृषि निदान ({diagnoses.filter((d) => d.status === "Pending").length})
                </button>
                <button
                    onClick={() => {
                        setActiveTab("database");
                        setDbError("");
                        setDbSuccess("");
                    }}
                    className={`tab-btn ${activeTab === "database" ? "active" : ""}`}
                >
                    ग्राम डेटा
                </button>
                {user && user.role === "superadmin" && (
                    <button
                        onClick={() => {
                            setActiveTab("superadmin");
                            setRoleError("");
                            setRoleSuccess("");
                        }}
                        className={`tab-btn ${activeTab === "superadmin" ? "active" : ""}`}
                    >
                        प्रधान प्रबंधन (Admins)
                    </button>
                )}
            </div>

            {isLoading ? (
                <div className="loading-spinner">डेटा लोड हो रहा है...</div>
            ) : (
                <div className="tab-viewport animated">
                    
                    {/* STATS TAB */}
                    {activeTab === "stats" && (
                        <div className="stats-tab animated">
                            <div className="stats-grid">
                                <div className="card stat-card">
                                    <Users size={24} className="stat-card-icon blue-icon" />
                                    <h4>कुल नागरिक</h4>
                                    <p className="stat-count">{stats.totalUsers}</p>
                                </div>
                                <div className="card stat-card">
                                    <MessageSquare size={24} className="stat-card-icon red-icon" />
                                    <h4>लंबित शिकायतें</h4>
                                    <p className="stat-count">{stats.pendingComplaints}</p>
                                </div>
                                <div className="card stat-card">
                                    <Bell size={24} className="stat-card-icon orange-icon" />
                                    <h4>कुल सूचनाएं</h4>
                                    <p className="stat-count">{stats.totalNotices}</p>
                                </div>
                                <div className="card stat-card">
                                    <Sprout size={24} className="stat-card-icon green-icon" />
                                    <h4>फसल रोग जांचें</h4>
                                    <p className="stat-count">{diagnoses.length}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* NOTICE TAB */}
                    {activeTab === "notice" && (
                        <div className="card notice-form-card animated">
                            <h3>नई सूचना पोस्ट करें (Post Notice)</h3>
                            {noticeError && <div className="form-error">{noticeError}</div>}
                            {noticeSuccess && <div className="form-success">{noticeSuccess}</div>}

                            <form onSubmit={handleNoticeSubmit} className="admin-form">
                                <div className="form-group">
                                    <label className="form-label">विषय (Title)</label>
                                    <input
                                        type="text"
                                        placeholder="जैसे: गाँव में टीकाकरण शिविर"
                                        value={noticeTitle}
                                        onChange={(e) => setNoticeTitle(e.target.value)}
                                        className="form-input"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">सूचना का विवरण (Description)</label>
                                    <textarea
                                        placeholder="सभी ग्रामीणों के लिए आवश्यक जानकारी लिखें..."
                                        value={noticeDesc}
                                        onChange={(e) => setNoticeDesc(e.target.value)}
                                        className="form-textarea"
                                        rows="5"
                                        required
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary submit-btn">
                                    <Send size={16} />
                                    सूचना प्रसारित करें
                                </button>
                            </form>
                        </div>
                    )}

                    {/* COMPLAINTS TAB */}
                    {activeTab === "complaint" && (
                        <div className="admin-complaints animated">
                            {selectedComplaint ? (
                                <div className="card edit-card animated">
                                    <h3>शिकायत निवारण अपडेट करें</h3>
                                    <p className="edit-meta">श्रेणी: {selectedComplaint.category}</p>
                                    <p className="edit-description">"{selectedComplaint.description}"</p>

                                    <form onSubmit={handleComplaintUpdate} className="admin-form">
                                        <div className="form-group">
                                            <label className="form-label">स्थिति (Status)</label>
                                            <select
                                                value={complaintStatus}
                                                onChange={(e) => setComplaintStatus(e.target.value)}
                                                className="form-select"
                                            >
                                                <option value="Pending">लंबित (Pending)</option>
                                                <option value="Resolved">समाधान हो गया (Resolved)</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">प्रतिक्रिया / उत्तर (Reply)</label>
                                            <textarea
                                                placeholder="ग्रामीण को समाधान के बारे में सूचित करें..."
                                                value={complaintReply}
                                                onChange={(e) => setComplaintReply(e.target.value)}
                                                className="form-textarea"
                                                rows="3"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">अनुमानित पूर्णता तिथि</label>
                                            <input
                                                type="date"
                                                value={resolutionDate}
                                                onChange={(e) => setResolutionDate(e.target.value)}
                                                className="form-input"
                                            />
                                        </div>

                                        <div className="edit-btn-row">
                                            <button type="submit" className="btn btn-primary">अपडेट करें</button>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedComplaint(null)}
                                                className="btn btn-secondary"
                                            >
                                                रद्द करें
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <div className="item-list">
                                    {complaints.length === 0 ? (
                                        <p className="empty-txt">कोई शिकायत दर्ज नहीं है।</p>
                                    ) : (
                                        complaints.map((c) => (
                                            <div
                                                key={c._id}
                                                onClick={() => selectComplaintForEdit(c)}
                                                className="card clickable-card"
                                            >
                                                <div className="card-top-row">
                                                    <span className={`badge badge-${c.status.toLowerCase()}`}>
                                                        {c.status}
                                                    </span>
                                                    <span className="card-date">{formatDate(c.createdAt)}</span>
                                                </div>
                                                <h4 className="card-item-title">{c.category}</h4>
                                                <p className="card-item-desc">"{c.description.substring(0, 50)}..."</p>
                                                <div className="click-action-indicator">
                                                    निवारण करने के लिए क्लिक करें <ChevronRight size={14} />
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* KRISHI TAB */}
                    {activeTab === "krishi" && (
                        <div className="admin-krishi animated">
                            {selectedDiagnosis ? (
                                <div className="card edit-card animated">
                                    <h3>कृषि निदान रिपोर्ट अपडेट करें</h3>
                                    
                                    {selectedDiagnosis.image && (
                                        <img
                                            src={`${API_URL.replace("/api", "")}/${selectedDiagnosis.image.replace(/\\/g, "/")}`}
                                            alt="Crop Sick"
                                            className="edit-crop-img"
                                        />
                                    )}

                                    <form onSubmit={handleDiagnosisUpdate} className="admin-form">
                                        <div className="form-group">
                                            <label className="form-label">फसल का नाम (Crop Name)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: Tomato"
                                                value={cropName}
                                                onChange={(e) => setCropName(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">बीमारी (Disease Name)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: Leaf Curl"
                                                value={disease}
                                                onChange={(e) => setDisease(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">अनुशंसित दवा (Medicine)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: Imidacloprid"
                                                value={medicine}
                                                onChange={(e) => setMedicine(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">उर्वरक (Fertilizer)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: NPK 19:19:19"
                                                value={fertilizer}
                                                onChange={(e) => setFertilizer(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">कृषि वैज्ञानिक सलाह (Advice)</label>
                                            <textarea
                                                placeholder="7 दिन बाद पानी में मिलाकर छिड़काव करें..."
                                                value={advice}
                                                onChange={(e) => setAdvice(e.target.value)}
                                                className="form-textarea"
                                                rows="3"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">जांच की स्थिति (Status)</label>
                                            <select
                                                value={diagnosisStatus}
                                                onChange={(e) => setDiagnosisStatus(e.target.value)}
                                                className="form-select"
                                            >
                                                <option value="Pending">🟡 लंबित (Pending)</option>
                                                <option value="In Review">🔵 समीक्षा में (In Review)</option>
                                                <option value="Completed">🟢 पूर्ण हो गया (Completed)</option>
                                            </select>
                                        </div>

                                        <div className="edit-btn-row">
                                            <button type="submit" className="btn btn-primary">अपडेट करें</button>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedDiagnosis(null)}
                                                className="btn btn-secondary"
                                            >
                                                रद्द करें
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <div className="item-list">
                                    {diagnoses.length === 0 ? (
                                        <p className="empty-txt">कोई फसल जांच अनुरोध नहीं है।</p>
                                    ) : (
                                        diagnoses.map((d) => (
                                            <div
                                                key={d._id}
                                                onClick={() => selectDiagnosisForEdit(d)}
                                                className="card clickable-card"
                                            >
                                                <div className="card-top-row">
                                                    <span className={`badge badge-${d.status.toLowerCase()}`}>
                                                        {d.status}
                                                    </span>
                                                    <span className="card-date">{formatDate(d.createdAt)}</span>
                                                </div>
                                                <div className="card-body-row">
                                                    {d.image && (
                                                        <img
                                                            src={`${API_URL.replace("/api", "")}/${d.image.replace(/\\/g, "/")}`}
                                                            alt="Crop"
                                                            className="admin-thumbnail"
                                                        />
                                                    )}
                                                    <div className="card-item-details">
                                                        {d.userId && <p className="sender-name">किसान: {d.userId.name} ({d.userId.village})</p>}
                                                        <p className="sender-details">फसल: {d.cropName || "अनिर्धारित"}</p>
                                                        <p className="sender-details">रोग: {d.disease || "अनिर्धारित"}</p>
                                                    </div>
                                                </div>
                                                <div className="click-action-indicator">
                                                    निदान रिपोर्ट भरने के लिए क्लिक करें <ChevronRight size={14} />
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* DATABASE TAB (Add Schemes, Directory, Emergency contacts) */}
                    {activeTab === "database" && (
                        <div className="database-tab-content animated">
                            {/* DB Sub Tabs */}
                            <div className="db-sub-tabs">
                                <button
                                    onClick={() => {
                                        setActiveDbSubTab("scheme");
                                        setDbError("");
                                        setDbSuccess("");
                                    }}
                                    className={`db-sub-btn ${activeDbSubTab === "scheme" ? "active" : ""}`}
                                >
                                    <Award size={14} />
                                    योजना जोड़ें
                                </button>
                                <button
                                    onClick={() => {
                                        setActiveDbSubTab("directory");
                                        setDbError("");
                                        setDbSuccess("");
                                    }}
                                    className={`db-sub-btn ${activeDbSubTab === "directory" ? "active" : ""}`}
                                >
                                    <BookOpen size={14} />
                                    निर्देशिका
                                </button>
                                <button
                                    onClick={() => {
                                        setActiveDbSubTab("emergency");
                                        setDbError("");
                                        setDbSuccess("");
                                    }}
                                    className={`db-sub-btn ${activeDbSubTab === "emergency" ? "active" : ""}`}
                                >
                                    <ShieldAlert size={14} />
                                    आपातकालीन
                                </button>
                            </div>

                            <div className="card db-form-card animated">
                                {dbError && <div className="form-error">{dbError}</div>}
                                {dbSuccess && <div className="form-success">{dbSuccess}</div>}

                                {/* ADD GOVERNMENT SCHEME FORM */}
                                {activeDbSubTab === "scheme" && (
                                    <form onSubmit={handleAddScheme} className="admin-form">
                                        <h3>नयी सरकारी योजना जोड़ें</h3>
                                        
                                        <div className="form-group">
                                            <label className="form-label">योजना का नाम (Scheme Name)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: PM किसान सम्मान निधि योजना"
                                                value={schemeName}
                                                onChange={(e) => setSchemeName(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">योजना का विवरण (Description)</label>
                                            <textarea
                                                placeholder="योजना के फायदे और लाभों का विवरण लिखें..."
                                                value={schemeDesc}
                                                onChange={(e) => setSchemeDesc(e.target.value)}
                                                className="form-textarea"
                                                rows="4"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">पात्रता (Eligibility)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: सभी सीमांत एवं लघु किसान"
                                                value={schemeElig}
                                                onChange={(e) => setSchemeElig(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">आवश्यक दस्तावेज़ (Required Documents)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: आधार कार्ड, खतौनी, बैंक पासबुक"
                                                value={schemeDocs}
                                                onChange={(e) => setSchemeDocs(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">आवेदन करने का लिंक (Apply Link - Optional)</label>
                                            <input
                                                type="url"
                                                placeholder="https://pmkisan.gov.in"
                                                value={schemeLink}
                                                onChange={(e) => setSchemeLink(e.target.value)}
                                                className="form-input"
                                            />
                                        </div>

                                        <button type="submit" className="btn btn-primary submit-btn">
                                            <Plus size={16} />
                                            योजना प्रकाशित करें
                                        </button>
                                    </form>
                                )}

                                {/* ADD DIRECTORY CONTACT FORM */}
                                {activeDbSubTab === "directory" && (
                                    <form onSubmit={handleAddDirectory} className="admin-form">
                                        <h3>निर्देशिका में नया संपर्क जोड़ें</h3>

                                        <div className="form-group">
                                            <label className="form-label">प्रोफेशनल का नाम (Name)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: रामू कुमार"
                                                value={dirName}
                                                onChange={(e) => setDirName(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">पेशा / काम (Profession)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: ट्रैक्टर मैकेनिक, प्लंबर"
                                                value={dirProf}
                                                onChange={(e) => setDirProf(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">मोबाइल नंबर (Mobile Number)</label>
                                            <input
                                                type="tel"
                                                maxLength="10"
                                                placeholder="10-अंकों का नंबर डालें"
                                                value={dirMobile}
                                                onChange={(e) => setDirMobile(e.target.value.replace(/\D/g, ""))}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">पता (Address/Location)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: मकान नंबर 42, रामपुर चौराहा"
                                                value={dirAddr}
                                                onChange={(e) => setDirAddr(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <button type="submit" className="btn btn-primary submit-btn">
                                            <Plus size={16} />
                                            संपर्क जोड़ें
                                        </button>
                                    </form>
                                )}

                                {/* ADD EMERGENCY CONTACT FORM */}
                                {activeDbSubTab === "emergency" && (
                                    <form onSubmit={handleAddEmergency} className="admin-form">
                                        <h3>नया आपातकालीन संपर्क जोड़ें</h3>

                                        <div className="form-group">
                                            <label className="form-label">विभाग / अधिकारी का नाम (Name)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: ग्राम पंचायत स्वास्थ्य केंद्र"
                                                value={emName}
                                                onChange={(e) => setEmName(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">पद / सेवा (Designation/Service)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: एम्बुलेंस सेवा, ग्राम प्रधान"
                                                value={emDesg}
                                                onChange={(e) => setEmDesg(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">मोबाइल नंबर (Mobile Number)</label>
                                            <input
                                                type="tel"
                                                placeholder="फोन नंबर डालें"
                                                value={emMobile}
                                                onChange={(e) => setEmMobile(e.target.value)}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <button type="submit" className="btn btn-primary submit-btn">
                                            <Plus size={16} />
                                            आपातकालीन नंबर जोड़ें
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === "superadmin" && (
                        <div className="superadmin-panel animated fadeIn">
                            {selectedUserToEdit ? (
                                <div className="card admin-form-card">
                                    <h3 style={{ marginBottom: "16px" }}>
                                        यूज़र की भूमिका और गाँव संपादित करें
                                    </h3>
                                    
                                    {roleError && <div className="error-message" style={{ marginBottom: "12px" }}>{roleError}</div>}
                                    
                                    <form onSubmit={handleRoleUpdate} className="admin-form">
                                        <div className="form-group">
                                            <label className="form-label">यूज़र का नाम</label>
                                            <input
                                                type="text"
                                                value={selectedUserToEdit.name}
                                                className="form-input"
                                                disabled
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">भूमिका (Role)</label>
                                            <select
                                                value={newRole}
                                                onChange={(e) => setNewRole(e.target.value)}
                                                className="form-input"
                                                required
                                            >
                                                <option value="user">किसान (Farmer / User)</option>
                                                <option value="admin">ग्राम प्रधान / मुखिया (Village Admin)</option>
                                                <option value="superadmin">सुपर-एडमिन (Owner / Superadmin)</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">गाँव (Village Name)</label>
                                            <input
                                                type="text"
                                                placeholder="जैसे: Dhuriya Imiliya"
                                                value={newVillage}
                                                onChange={(e) => setNewVillage(e.target.value)}
                                                className="form-input"
                                            />
                                            <small style={{ color: "var(--text-secondary)", marginTop: "4px", display: "block" }}>
                                                नोट: ग्राम प्रधान (Admin) के लिए गाँव का नाम दर्ज करना आवश्यक है।
                                            </small>
                                        </div>

                                        <div className="form-actions" style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                                            <button type="submit" className="btn btn-primary">
                                                बदलाव सहेजें (Save Changes)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedUserToEdit(null)}
                                                className="btn btn-secondary"
                                            >
                                                रद्द करें
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <div className="card superadmin-users-card">
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                                        <h3>पंजीकृत यूज़र सूची (Registered Users)</h3>
                                        <span style={{ fontSize: "12px", background: "var(--bg-tag-info)", color: "var(--text-tag-info)", padding: "4px 8px", borderRadius: "12px", fontWeight: "bold" }}>
                                            कुल यूज़र्स: {allUsers.length}
                                        </span>
                                    </div>

                                    {roleSuccess && <div className="success-message" style={{ marginBottom: "12px" }}>{roleSuccess}</div>}

                                    <div className="table-responsive" style={{ overflowX: "auto" }}>
                                        <table className="admin-users-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                                            <thead>
                                                <tr style={{ borderBottom: "2px solid var(--border-color)", textAlign: "left" }}>
                                                    <th style={{ padding: "10px 8px" }}>नाम</th>
                                                    <th style={{ padding: "10px 8px" }}>मोबाइल</th>
                                                    <th style={{ padding: "10px 8px" }}>गाँव</th>
                                                    <th style={{ padding: "10px 8px" }}>भूमिका</th>
                                                    <th style={{ padding: "10px 8px", textAlign: "right" }}>कार्य</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {allUsers.map((u) => (
                                                    <tr key={u._id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                                                        <td style={{ padding: "10px 8px", fontWeight: "600" }}>{u.name}</td>
                                                        <td style={{ padding: "10px 8px" }}>{u.mobile}</td>
                                                        <td style={{ padding: "10px 8px" }}>{formatVillageName(u.village) || "—"}</td>
                                                        <td style={{ padding: "10px 8px" }}>
                                                            <span style={{
                                                                padding: "2px 6px",
                                                                borderRadius: "4px",
                                                                fontSize: "11px",
                                                                fontWeight: "bold",
                                                                background: u.role === "superadmin" ? "#fbe5e5" : u.role === "admin" ? "#e6f4ea" : "#f1f3f4",
                                                                color: u.role === "superadmin" ? "#c5221f" : u.role === "admin" ? "#137333" : "#3c4043"
                                                            }}>
                                                                {u.role === "superadmin" ? "सुपर-एडमिन" : u.role === "admin" ? "ग्राम प्रधान" : "किसान"}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: "10px 8px", textAlign: "right" }}>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedUserToEdit(u);
                                                                    setNewRole(u.role || "user");
                                                                    setNewVillage(u.village || "");
                                                                    setRoleError("");
                                                                    setRoleSuccess("");
                                                                }}
                                                                className="btn btn-secondary"
                                                                style={{ padding: "4px 8px", fontSize: "11px" }}
                                                            >
                                                                बदलें
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
