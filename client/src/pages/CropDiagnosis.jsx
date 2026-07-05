import React, { useContext, useEffect, useState, useRef } from "react";
import { Sprout, Camera, CheckCircle2, AlertTriangle, HelpCircle, Activity } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./CropDiagnosis.css";

const CropDiagnosis = () => {
    const { token } = useContext(AuthContext);
    const [diagnoses, setDiagnoses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // File upload
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [activeImage, setActiveImage] = useState(null);
    
    // WebRTC Live Camera States & Refs
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraStream, setCameraStream] = useState(null);
    const videoRef = useRef(null);
    const galleryInputRef = useRef(null);

    const startCamera = async (facing = "environment") => {
        setError("");
        try {
            // Stop any existing stream
            if (cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facing }
            });
            setCameraStream(stream);
            setCameraActive(true);
            
            // Set video source object once video element is rendered
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            }, 150);
        } catch (err) {
            console.error("Camera access error:", err);
            alert("कैमरा शुरू करने में असमर्थ। कृपया ब्राउज़र सेटिंग्स में कैमरा परमिशन दें या गैलरी से फोटो अपलोड करें।");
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
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            canvas.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], "captured_crop.jpg", { type: "image/jpeg" });
                    setSelectedImage(file);
                    setImagePreview(URL.createObjectURL(file));
                    setError("");
                    stopCamera();
                }
            }, "image/jpeg", 0.95);
        }
    };

    const fetchMyDiagnoses = async () => {
        try {
            const res = await fetch(`${API_URL}/krishi/my`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to fetch diagnoses");
            setDiagnoses(data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchMyDiagnoses();
    }, [token]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            setImagePreview(URL.createObjectURL(file));
            setError("");
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current.click();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!selectedImage) {
            setError("कृपया फसल की फोटो चुनें या कैमरे से खींचें।");
            return;
        }

        setIsSubmitting(true);
        const formData = new FormData();
        formData.append("image", selectedImage);

        try {
            const res = await fetch(`${API_URL}/krishi/diagnose`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Upload failed");

            setSuccess("फोटो सफलतापूर्वक अपलोड हो गई है! पंचायत कृषि वैज्ञानिक जल्द ही इसकी जांच करेंगे।");
            setSelectedImage(null);
            setImagePreview(null);
            fetchMyDiagnoses(); // Refresh list
        } catch (err) {
            setError(err.message || "अपलोड करने में विफल। कृपया पुनः प्रयास करें।");
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredDiagnoses = diagnoses.filter(
        (d) =>
            d.cropName?.toLowerCase().includes(search.toLowerCase()) ||
            d.disease?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="diagnosis-container animated">
            <div className="page-header">
                <Sprout size={24} className="header-icon diagnosis-icon" />
                <h2>फसल रोग जांच (Crop Diagnosis)</h2>
            </div>

            {/* Search Box */}
            <div className="search-box-container">
                <input
                    type="text"
                    placeholder="फसल या रोग खोजें..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="search-box-input"
                />
            </div>

            {/* Upload Section */}
            <div className="card upload-card">
                <h3>पीड़ित फसल की फोटो भेजें</h3>
                <p className="upload-tip">बीमारी का पता लगाने के लिए फसल के संक्रमित हिस्से की साफ फोटो अपलोड करें।</p>

                {error && <div className="form-error">{error}</div>}
                {success && <div className="form-success">{success}</div>}

                <form onSubmit={handleSubmit} className="upload-form">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        ref={galleryInputRef}
                        style={{ display: "none" }}
                    />

                    {imagePreview ? (
                        <div className="preview-container">
                            <img src={imagePreview} alt="Crop Preview" className="crop-preview-img" />
                            <div className="upload-options-row">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-upload-option"
                                    onClick={() => startCamera("environment")}
                                >
                                    <Camera size={16} style={{ marginRight: 6 }} />
                                    नया फोटो लें
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-upload-option"
                                    onClick={() => galleryInputRef.current.click()}
                                >
                                    <span style={{ marginRight: 6 }}>🖼️</span>
                                    गैलरी से बदलें
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="upload-options-container">
                            <div className="upload-btn-card" onClick={() => startCamera("environment")}>
                                <Camera size={36} className="option-icon camera-color" />
                                <h4>कैमरा से फोटो लें</h4>
                                <p>लाइव फोटो खींचें</p>
                            </div>
                            <div className="upload-btn-card" onClick={() => galleryInputRef.current.click()}>
                                <span className="option-emoji-icon">🖼️</span>
                                <h4>गैलरी से चुनें</h4>
                                <p>फाइल अपलोड करें</p>
                            </div>
                        </div>
                    )}

                    {imagePreview && (
                        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-submit-upload">
                            {isSubmitting ? "अपलोड हो रहा है..." : "जांच के लिए भेजें"}
                        </button>
                    )}
                </form>
            </div>

            {/* Stats Card */}
            <div className="stats-card">
               🌾 Total Reports: {diagnoses.length}
            </div>

            {/* Diagnosis History List */}
            <h3 className="section-title">आपकी फसल जांच इतिहास</h3>

            {isLoading ? (
                <div className="loading-spinner">लोड हो रहा है...</div>
            ) : filteredDiagnoses.length === 0 ? (
                <div className="empty-state">
                    <span>🌾</span>
                    <p>{search ? "कोई मेल खाती हुई रिपोर्ट नहीं मिली।" : "आपने अभी तक कोई फसल रोग जांच नहीं कराई है।"}</p>
                </div>
            ) : (
                <div className="diagnoses-list">
                    {filteredDiagnoses.map((d) => (
                        <div key={d._id} className="card diagnosis-item-card">
                            <div className="diagnosis-item-header">
                                {d.status === "Pending" && (
                                    <span className="badge badge-pending">
                                        <Activity size={12} style={{ marginRight: 4 }} />
                                        जांच लंबित (Pending)
                                    </span>
                                )}
                                {d.status === "In Review" && (
                                    <span className="badge badge-info">
                                        <Activity size={12} style={{ marginRight: 4 }} />
                                        समीक्षा में (In Review)
                                    </span>
                                )}
                                {d.status === "Completed" && (
                                    <span className="badge badge-completed">
                                        <CheckCircle2 size={12} style={{ marginRight: 4 }} />
                                        जांच पूर्ण (Completed)
                                    </span>
                                )}
                                <p className="report-date">
                                    {new Date(d.createdAt).toLocaleDateString("hi-IN")}
                                </p>
                            </div>

                            <div className="diagnosis-body">
                                {d.image && (
                                    <div 
                                        className="diagnosis-img-wrapper"
                                        style={{ cursor: "pointer" }}
                                        onClick={() => setActiveImage(`${API_URL.replace("/api", "")}/${d.image.replace(/\\/g, "/")}`)}
                                        title="बड़ी फोटो देखने के लिए क्लिक करें"
                                    >
                                        <img
                                            src={`${API_URL.replace("/api", "")}/${d.image.replace(/\\/g, "/")}`}
                                            alt="Crop"
                                            className="diagnosis-thumbnail"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://placehold.co/100x100?text=Crop";
                                            }}
                                        />
                                    </div>
                                )}

                                <div className="diagnosis-summary-info">
                                    <h4 className="crop-title">
                                        फसल: {d.cropName || "जांच की जा रही है..."}
                                    </h4>
                                    <p className="disease-name">
                                        रोग: {d.disease || "जांच की जा रही है..."}
                                    </p>
                                </div>
                            </div>

                            {/* Remedy Details if Completed */}
                            {d.status === "Completed" && (
                                <div className="remedy-box animated">
                                    <div className="remedy-item">
                                        <span className="remedy-label">💊 दवा (Medicine):</span>
                                        <p className="remedy-value">{d.medicine || "उपलब्ध नहीं"}</p>
                                    </div>
                                    <div className="remedy-item">
                                        <span className="remedy-label">🌱 उर्वरक (Fertilizer):</span>
                                        <p className="remedy-value">{d.fertilizer || "उपलब्ध नहीं"}</p>
                                    </div>
                                    <div className="remedy-item">
                                        <span className="remedy-label">📝 वैज्ञानिक सलाह (Advice):</span>
                                        <p className="remedy-value">{d.advice || "नियमित देखभाल करें।"}</p>
                                    </div>
                                </div>
                            )}

                            {d.status === "In Review" && (
                                <div className="pending-advisory-box" style={{ backgroundColor: "rgba(59, 130, 246, 0.08)", color: "#1d4ed8" }}>
                                    <Activity size={14} className="pending-icon" style={{ color: "#1d4ed8" }} />
                                    <span>कृषि वैज्ञानिक आपके फसल रोग की जांच कर रहे हैं। जल्द ही समाधान दिया जाएगा।</span>
                                </div>
                            )}

                            {d.status === "Pending" && (
                                <div className="pending-advisory-box">
                                    <HelpCircle size={14} className="pending-icon" />
                                    <span>पंचायत कृषि अधिकारी जल्द ही आपकी फोटो की समीक्षा करेंगे।</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Image Modal */}
            {activeImage && (
                <div className="image-modal-overlay" onClick={() => setActiveImage(null)}>
                    <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
                        <img src={activeImage} alt="Full Crop" className="full-modal-img" />
                        <button className="close-modal-btn" onClick={() => setActiveImage(null)}>×</button>
                    </div>
                </div>
            )}

            {/* Custom WebRTC camera modal */}
            {cameraActive && (
                <div className="custom-camera-overlay">
                    <div className="custom-camera-content">
                        <h3>📸 फसल की फोटो खींचें</h3>
                        <p className="camera-modal-subtitle">फसल के बीमारी वाले हिस्से को फोकस में रखें</p>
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
                                📸 फोटो खींचें
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CropDiagnosis;
