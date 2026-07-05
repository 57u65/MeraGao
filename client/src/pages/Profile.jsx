import React, { useContext, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { User, Phone, MapPin, Shield, LogOut, Info, Camera, Edit2, Check, X } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./Profile.css";

const Profile = () => {
    const { user, logout, updateProfile } = useContext(AuthContext);
    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState("");
    const [village, setVillage] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showPhotoModal, setShowPhotoModal] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraStream, setCameraStream] = useState(null);
    const videoRef = useRef(null);
    const galleryInputRef = useRef(null);

    const startCamera = async (facing = "user") => {
        setError("");
        try {
            if (cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facing }
            });
            setCameraStream(stream);
            setCameraActive(true);
            
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            }, 150);
        } catch (err) {
            console.error("Camera access error:", err);
            alert("कैमरा शुरू करने में असमर्थ। कृपया ब्राउज़र सेटिंग्स में कैमरा अनुमति (Permission) दें या गैलरी से फोटो चुनें।");
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
        }
        setCameraStream(null);
        setCameraActive(false);
    };

    const capturePhoto = () => {
        if (videoRef.current) {
            const video = videoRef.current;
            const canvas = document.createElement("canvas");
            canvas.width = video.videoWidth || 480;
            canvas.height = video.videoHeight || 480; // Square crop for profile picture
            const ctx = canvas.getContext("2d");
            
            const size = Math.min(video.videoWidth, video.videoHeight);
            const sx = (video.videoWidth - size) / 2;
            const sy = (video.videoHeight - size) / 2;
            
            ctx.drawImage(video, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
            
            canvas.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], "profile_avatar.jpg", { type: "image/jpeg" });
                    setSelectedFile(file);
                    setPreviewUrl(URL.createObjectURL(file));
                    setError("");
                    stopCamera();
                }
            }, "image/jpeg", 0.95);
        }
    };

    // Initialize state when user is loaded
    useEffect(() => {
        if (user) {
            setName(user.name || "");
            setVillage(user.village || "");
            setPreviewUrl(user.profilePic || "");
        }
    }, [user]);

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // Get Initials as fallback
    const getInitials = (name) => {
        if (!name) return "K";
        const parts = name.split(" ").filter(p => p.trim() !== "");
        if (parts.length > 1) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name[0].toUpperCase();
    };

    const displayRole = (role) => {
        if (role === "admin" || role === "superadmin") {
            return "प्रशासक (Admin)";
        }
        return "किसान (Farmer)";
    };

    const formatVillageName = (v) => {
        if (!v) return "अनिर्धारित";
        const val = v.trim().toLowerCase();
        if (val === "dhuriya imiliya" || val === "dhuriya imliya" || val === "dhuriyaimiliya" || val === "धुरिया इमिलिया") {
            return "धुरिया इमिलिया";
        }
        return v;
    };

    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith("http")) return path;
        const baseHost = API_URL.replace("/api", "");
        return `${baseHost}/${path}`;
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file type
            if (!file.type.startsWith("image/")) {
                setError("कृपया केवल फोटो (Image) फाइल चुनें");
                return;
            }
            // Check file size (5MB limit)
            if (file.size > 5 * 1024 * 1024) {
                setError("फोटो का साइज़ 5MB से कम होना चाहिए");
                return;
            }
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setError("");
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setName(user.name || "");
        setVillage(user.village || "");
        setPreviewUrl(user.profilePic || "");
        setSelectedFile(null);
        setError("");
        setSuccess("");
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setError("नाम लिखना अनिवार्य है");
            return;
        }

        setIsSaving(true);
        setError("");
        setSuccess("");

        try {
            const formData = new FormData();
            formData.append("name", name.trim());
            formData.append("village", village.trim());
            if (selectedFile) {
                formData.append("profilePic", selectedFile);
            }

            await updateProfile(formData);
            setSuccess("प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई है!");
            setTimeout(() => {
                setIsEditing(false);
                setSuccess("");
            }, 1500);
        } catch (err) {
            setError(err.message || "प्रोफ़ाइल अपडेट करने में विफल");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="profile-container animated">
            {success && <div className="profile-alert success-alert animated slideDown">🟢 {success}</div>}
            {error && <div className="profile-alert error-alert animated slideDown">🔴 {error}</div>}

            <div className="profile-card-header card">
                <div className="avatar-container">
                    <div className="avatar-circle">
                        {previewUrl ? (
                            <img 
                                src={selectedFile ? previewUrl : getImageUrl(previewUrl)} 
                                alt="User Profile" 
                                className="profile-avatar-img"
                                onError={(e) => {
                                    // Fallback to initials if image fails to load
                                    e.target.style.display = "none";
                                    e.target.nextSibling.style.display = "flex";
                                }}
                            />
                        ) : null}
                        <div 
                            className="avatar-initials" 
                            style={{ display: previewUrl ? "none" : "flex" }}
                        >
                            {getInitials(name || user.name)}
                        </div>
                    </div>
                    {isEditing && (
                        <button 
                            type="button"
                            className="avatar-upload-btn" 
                            onClick={() => setShowPhotoModal(true)}
                            title="प्रोफ़ाइल फोटो बदलें"
                        >
                            <Camera size={16} />
                        </button>
                    )}
                </div>

                {!isEditing ? (
                    <>
                        <h3 className="profile-username">{user.name}</h3>
                        <span className="profile-role-badge">
                            {displayRole(user.role)}
                        </span>
                        <button onClick={() => setIsEditing(true)} className="btn btn-primary btn-edit-profile">
                            <Edit2 size={14} style={{ marginRight: 6 }} />
                            प्रोफ़ाइल बदलें (Edit Profile)
                        </button>
                    </>
                ) : (
                    <span className="profile-role-editing">प्रोफ़ाइल संपादित कर रहे हैं...</span>
                )}
            </div>

            {!isEditing ? (
                // View Mode
                <div className="profile-details card animated fadeIn">
                    <h4 className="detail-section-title">व्यक्तिगत जानकारी (Personal Info)</h4>
                    
                    <div className="detail-item">
                        <User size={18} className="detail-icon" />
                        <div className="detail-info">
                            <span className="detail-label">नाम</span>
                            <span className="detail-value">{user.name}</span>
                        </div>
                    </div>

                    <div className="detail-item">
                        <Phone size={18} className="detail-icon" />
                        <div className="detail-info">
                            <span className="detail-label">मोबाइल नंबर</span>
                            <span className="detail-value">{user.mobile}</span>
                        </div>
                    </div>

                    <div className="detail-item">
                        <MapPin size={18} className="detail-icon" />
                        <div className="detail-info">
                            <span className="detail-label">गाँव का नाम</span>
                            <span className="detail-value">{formatVillageName(user.village)}</span>
                        </div>
                    </div>

                    <div className="detail-item">
                        <Shield size={18} className="detail-icon" />
                        <div className="detail-info">
                            <span className="detail-label">अधिकार क्षेत्र (Role)</span>
                            <span className="detail-value">{user.role}</span>
                        </div>
                    </div>
                </div>
            ) : (
                // Edit Mode Form
                <form onSubmit={handleSave} className="profile-edit-form card animated fadeIn">
                    <h4 className="detail-section-title">प्रोफ़ाइल बदलें (Edit Profile)</h4>

                    <div className="form-group">
                        <label className="form-label">नाम (Name) *</label>
                        <input 
                            type="text" 
                            className="form-input" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="अपना पूरा नाम लिखें"
                            disabled={isSaving}
                            maxLength={50}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">गाँव का नाम (Village Name)</label>
                        <input 
                            type="text" 
                            className="form-input" 
                            value={village}
                            onChange={(e) => setVillage(e.target.value)}
                            placeholder="अपने गाँव का नाम लिखें"
                            disabled={isSaving}
                            maxLength={50}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">मोबाइल नंबर (अपरिवर्तनीय)</label>
                        <input 
                            type="text" 
                            className="form-input disabled-input" 
                            value={user.mobile}
                            disabled
                        />
                        <span className="form-tip">सुरक्षा कारणों से मोबाइल नंबर बदला नहीं जा सकता।</span>
                    </div>

                    <div className="edit-actions-row">
                        <button 
                            type="button" 
                            onClick={handleCancel} 
                            className="btn btn-secondary-outline btn-edit-cancel"
                            disabled={isSaving}
                        >
                            <X size={16} style={{ marginRight: 6 }} />
                            रद्द करें
                        </button>
                        <button 
                            type="submit" 
                            className="btn btn-primary btn-edit-save"
                            disabled={isSaving}
                        >
                            <Check size={16} style={{ marginRight: 6 }} />
                            {isSaving ? "सहेज रहे हैं..." : "सहेजें (Save)"}
                        </button>
                    </div>
                </form>
            )}

            <div className="profile-actions card">
                <div className="action-item">
                    <Info size={18} className="action-icon" />
                    <div className="action-info">
                        <span className="action-label">ऐप का वर्शन (App Version)</span>
                        <span className="action-value">v1.0.0 (PWA Ready)</span>
                    </div>
                </div>

                {!isEditing && (
                    <button onClick={handleLogout} className="btn btn-danger-outline logout-action-btn">
                        <LogOut size={16} />
                        लॉगआउट करें (Log Out)
                    </button>
                )}
            </div>

            {/* Hidden input for gallery */}
            <input 
                type="file" 
                accept="image/*"
                onChange={handleFileChange}
                ref={galleryInputRef}
                style={{ display: "none" }}
            />

            {/* Photo upload options Modal */}
            {showPhotoModal && (
                <div className="photo-modal-overlay" onClick={() => setShowPhotoModal(false)}>
                    <div className="photo-modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>प्रोफ़ाइल फोटो बदलें</h3>
                        <p className="photo-modal-subtitle">कृपया फोटो अपलोड करने का माध्यम चुनें:</p>
                        <div className="photo-options-grid">
                            <div className="photo-option-card" onClick={() => {
                                startCamera("user");
                                setShowPhotoModal(false);
                            }}>
                                <Camera size={32} className="photo-opt-icon camera-blue" />
                                <span>📸 सेल्फी कैमरा लें</span>
                            </div>
                            <div className="photo-option-card" onClick={() => {
                                galleryInputRef.current.click();
                                setShowPhotoModal(false);
                            }}>
                                <span className="photo-opt-emoji">🖼️</span>
                                <span>गैलरी से चुनें</span>
                            </div>
                        </div>
                        <button type="button" className="btn btn-secondary btn-close-photo-modal" onClick={() => setShowPhotoModal(false)}>
                            रद्द करें
                        </button>
                    </div>
                </div>
            )}

            {/* Custom WebRTC camera modal */}
            {cameraActive && (
                <div className="custom-camera-overlay">
                    <div className="custom-camera-content">
                        <h3>📸 प्रोफ़ाइल फोटो लें</h3>
                        <p className="camera-modal-subtitle">अपना चेहरा कैमरे के बीच में रखें</p>
                        <div className="camera-video-wrapper">
                            <video 
                                ref={videoRef} 
                                autoPlay 
                                playsInline 
                                className="camera-video-element"
                            />
                        </div>
                        <div className="camera-actions-row">
                            <button type="button" className="btn btn-secondary btn-camera-cancel" onClick={stopCamera}>
                                बंद करें
                            </button>
                            <button type="button" className="btn btn-primary btn-camera-capture" onClick={capturePhoto}>
                                📸 फोटो लें
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
