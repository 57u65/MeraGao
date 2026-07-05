import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
    Bell, 
    MessageSquare, 
    CloudSun, 
    Sprout, 
    ChevronRight, 
    BookOpen, 
    ShieldAlert, 
    Award, 
    Download, 
    Calendar,
    MapPin,
    Droplets,
    Wind,
    PhoneCall,
    ArrowUpRight,
    UserCheck,
    CloudRain,
    Sun,
    Cloudy,
    RefreshCcw
} from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./Dashboard.css";

const Dashboard = () => {
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        complaints: 0,
        diagnoses: 0,
        notices: 0,
    });
    const [latestNotice, setLatestNotice] = useState(null);
    const [latestScheme, setLatestScheme] = useState(null);
    const [weather, setWeather] = useState(null);
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [dataLoading, setDataLoading] = useState(true);
    const [isRefreshingWeather, setIsRefreshingWeather] = useState(false);
    const [isGpsMode, setIsGpsMode] = useState(false);
    const [isDetectingLocation, setIsDetectingLocation] = useState(false);

    useEffect(() => {
        // Capture PWA Install Prompt
        const handleBeforeInstall = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        window.addEventListener("beforeinstallprompt", handleBeforeInstall);

        const fetchDashboardData = async () => {
            try {
                // Get notices to find the latest one
                const noticeRes = await fetch(`${API_URL}/notices`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const notices = await noticeRes.json();
                let noticesCount = 0;
                if (notices && notices.length > 0) {
                    noticesCount = notices.length;
                    const sortedNotices = notices.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    setLatestNotice(sortedNotices[0]);
                }

                // Get complaints count
                const complaintRes = await fetch(`${API_URL}/complaints/my`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const complaints = await complaintRes.json();

                // Get crop diagnoses count
                const diagnosisRes = await fetch(`${API_URL}/krishi/my`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const diagnoses = await diagnosisRes.json();

                // Get schemes to find the latest one
                const schemeRes = await fetch(`${API_URL}/schemes`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const schemes = await schemeRes.json();
                if (schemes && schemes.length > 0) {
                    const sortedSchemes = schemes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    setLatestScheme(sortedSchemes[0]);
                }

                setStats({
                    complaints: complaints.length || 0,
                    diagnoses: diagnoses.length || 0,
                    notices: noticesCount || 0,
                });
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            }
        };

        // Fetch quick weather info
        const fetchWeather = async () => {
            try {
                const defaultCity = user?.village || "Varanasi";
                const res = await fetch(`${API_URL}/weather/${encodeURIComponent(defaultCity)}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (data && data.temperature) {
                    setWeather({
                        temp: data.temperature,
                        condition: data.weather,
                        advice: data.agricultureAdvice,
                        humidity: data.humidity || "N/A",
                        windSpeed: data.windSpeed || "N/A",
                        city: data.city || defaultCity,
                    });
                }
            } catch (error) {
                console.error("Failed to fetch weather info", error);
            }
        };

        const loadAllData = async () => {
            setDataLoading(true);
            if (token) {
                // Fetch dashboard metadata and notices first (very fast DB lookups)
                await fetchDashboardData();
                setDataLoading(false);
                
                // Fetch weather asynchronously in the background without blocking render
                fetchWeather();
            } else {
                setDataLoading(false);
            }
        };

        loadAllData();

        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
        };
    }, [token, user]);

    const handleRefreshWeather = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isRefreshingWeather) return;

        setIsRefreshingWeather(true);
        try {
            let lookupCity = user?.village || "Varanasi";
            if (isGpsMode && weather && weather.lat && weather.lon) {
                lookupCity = `${weather.lat},${weather.lon}`;
            }

            const res = await fetch(`${API_URL}/weather/${encodeURIComponent(lookupCity)}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (data && data.temperature) {
                setWeather({
                    temp: data.temperature,
                    condition: data.weather,
                    advice: data.agricultureAdvice,
                    humidity: data.humidity || "N/A",
                    windSpeed: data.windSpeed || "N/A",
                    city: data.city || lookupCity,
                    lat: isGpsMode ? weather.lat : null,
                    lon: isGpsMode ? weather.lon : null
                });
            }
        } catch (error) {
            console.error("Failed to refresh weather info", error);
        } finally {
            setTimeout(() => {
                setIsRefreshingWeather(false);
            }, 800);
        }
    };

    const handleDetectLocation = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isGpsMode) {
            // Switch back to Registered Village Mode
            setIsGpsMode(false);
            setIsRefreshingWeather(true);
            try {
                const defaultCity = user?.village || "Varanasi";
                const res = await fetch(`${API_URL}/weather/${encodeURIComponent(defaultCity)}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (data && data.temperature) {
                    setWeather({
                        temp: data.temperature,
                        condition: data.weather,
                        advice: data.agricultureAdvice,
                        humidity: data.humidity || "N/A",
                        windSpeed: data.windSpeed || "N/A",
                        city: data.city || defaultCity,
                    });
                }
            } catch (err) {
                console.error("Failed to restore village weather", err);
            } finally {
                setIsRefreshingWeather(false);
            }
            return;
        }

        if (!navigator.geolocation) {
            alert("आपके ब्राउज़र में जीपीएस (GPS) सपोर्ट नहीं है।");
            return;
        }

        setIsDetectingLocation(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const res = await fetch(`${API_URL}/weather/${latitude},${longitude}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const data = await res.json();
                    if (data && data.temperature) {
                        setWeather({
                            temp: data.temperature,
                            condition: data.weather,
                            advice: data.agricultureAdvice,
                            humidity: data.humidity || "N/A",
                            windSpeed: data.windSpeed || "N/A",
                            city: data.city || "आपकी लोकेशन",
                            lat: latitude,
                            lon: longitude
                        });
                        setIsGpsMode(true);
                    }
                } catch (err) {
                    console.error("Failed to fetch GPS weather", err);
                    alert("लाइव स्थान का मौसम प्राप्त करने में असमर्थ।");
                } finally {
                    setIsDetectingLocation(false);
                }
            },
            (error) => {
                console.error("GPS error:", error);
                alert("जीपीएस (GPS) लोकेशन एक्सेस करने की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।");
                setIsDetectingLocation(false);
            },
            { enableHighAccuracy: true, timeout: 5000 }
        );
    };

    const handleInstallApp = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`User response to the install prompt: ${outcome}`);
            setDeferredPrompt(null);
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString("hi-IN", {
            day: "numeric",
            month: "short",
        });
    };

    const getFestivalWish = () => {
        const today = new Date();
        const month = today.getMonth() + 1; // 1-indexed
        const date = today.getDate();
        const key = `${month}-${date}`;

        const festivals = {
            "1-1": "नव वर्ष (New Year) की हार्दिक शुभकामनाएं! 🌟",
            "1-14": "मकर संक्रांति और पोंगल की हार्दिक शुभकामनाएं! 🌾🪁",
            "1-26": "गणतंत्र दिवस (Republic Day) की हार्दिक शुभकामनाएं! 🇮🇳",
            "3-3": "होलिका दहन की हार्दिक शुभकामनाएं! 🔥✨",
            "3-4": "रंगों के पावन पर्व होली की हार्दिक शुभकामनाएं! 🎨✨",
            "3-20": "ईद-उल-फितर की दिली मुबारकबाद! 🌙✨",
            "3-21": "ईद-उल-फितर की दिली मुबारकबाद! 🌙✨",
            "8-15": "स्वतंत्रता दिवस (Independence Day) की हार्दिक शुभकामनाएं! 🇮🇳✨",
            "8-28": "भाई-बहन के स्नेह के प्रतीक रक्षाबंधन की हार्दिक शुभकामनाएं! 👫🎀",
            "10-2": "गांधी जयंती और लाल बहादुर शास्त्री जयंती की शुभकामनाएं! 🕊️🇮🇳",
            "10-20": "विजयदशमी (दशहरा) की हार्दिक शुभकामनाएं! 🏹✨",
            "11-8": "प्रकाश के पावन पर्व दीपावली की हार्दिक शुभकामनाएं! 🪔✨",
            "11-9": "गोवर्धन पूजा की हार्दिक शुभकामनाएं! 🌾🪔",
            "12-25": "क्रिसमस (Christmas) की हार्दिक शुभकामनाएं! 🎄✨"
        };
        return festivals[key] || null;
    };

    const festivalWish = getFestivalWish();

    const greetingInfo = (() => {
        const hour = new Date().getHours();
        if (hour >= 4 && hour < 12) return { text: "नमस्ते / सुप्रभात", icon: "🌅" };
        if (hour >= 12 && hour < 17) return { text: "नमस्ते / शुभ दोपहर", icon: "☀️" };
        if (hour >= 17 && hour < 22) return { text: "नमस्ते / शुभ संध्या", icon: "🌆" };
        return { text: "नमस्ते / शुभ रात्रि", icon: "🌙" };
    })();

    const getWeatherClass = (condition) => {
        if (!condition) return "weather-default";
        const cond = condition.toLowerCase();
        if (cond.includes("rain") || cond.includes("drizzle") || cond.includes("shower") || cond.includes("thunderstorm") || cond.includes("barish") || cond.includes("बारिश") || cond.includes("बौछार") || cond.includes("वर्षा")) {
            return "weather-rainy";
        }
        if (cond.includes("clear") || cond.includes("sun") || cond.includes("hot") || cond.includes("धूप") || cond.includes("साफ़")) {
            return "weather-sunny";
        }
        if (cond.includes("cloud") || cond.includes("overcast") || cond.includes("mist") || cond.includes("fog") || cond.includes("haze") || cond.includes("बादल") || cond.includes("कोहरा") || cond.includes("धुंध")) {
            return "weather-cloudy";
        }
        return "weather-default";
    };

    const formatVillageName = (v) => {
        if (!v) return "";
        const val = v.trim().toLowerCase();
        if (val === "dhuriya imiliya" || val === "dhuriya imliya" || val === "dhuriyaimiliya" || val === "धुरिया इमिलिया") {
            return "धुरिया इमिलिया";
        }
        return v;
    };

    const getWeatherIcon = (condition) => {
        if (!condition) return <CloudSun size={28} />;
        const cond = condition.toLowerCase();
        if (cond.includes("rain") || cond.includes("drizzle") || cond.includes("shower") || cond.includes("thunderstorm") || cond.includes("barish") || cond.includes("बारिश") || cond.includes("बौछार") || cond.includes("वर्षा")) {
            return <CloudRain size={28} className="weather-icon-animated rain-icon" />;
        }
        if (cond.includes("clear") || cond.includes("sun") || cond.includes("hot") || cond.includes("धूप") || cond.includes("साफ़")) {
            return <Sun size={28} className="weather-icon-animated sun-icon" />;
        }
        if (cond.includes("cloud") || cond.includes("overcast") || cond.includes("mist") || cond.includes("fog") || cond.includes("haze") || cond.includes("बादल") || cond.includes("कोहरा") || cond.includes("धुंध")) {
            return <Cloudy size={28} className="weather-icon-animated cloud-icon" />;
        }
        return <CloudSun size={28} className="weather-icon-animated" />;
    };

    if (dataLoading) {
        return (
            <div className="dashboard-container skeleton-loading">
                <div className="welcome-banner skeleton"></div>
                <div className="skeleton-card skeleton-weather"></div>
                <div className="skeleton-card skeleton-notice"></div>
                <div className="skeleton-grid">
                    <div className="skeleton-grid-item"></div>
                    <div className="skeleton-grid-item"></div>
                    <div className="skeleton-grid-item"></div>
                    <div className="skeleton-grid-item"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container animated">
            {/* WELCOME HERO BANNER */}
            <div className="welcome-banner">
                <div className="banner-glass">
                    {festivalWish && (
                        <div className="festival-banner animated fadeIn">
                            <span className="festive-emoji">🎉</span>
                            <span className="festival-message-text">{festivalWish}</span>
                        </div>
                    )}
                    <div className="banner-header-row">
                        <span className="banner-wave">{greetingInfo.icon}</span>
                        <div className="banner-text">
                            <h2>{greetingInfo.text}, {user ? user.name : "किसान भाई"}!</h2>
                            <p className="village-location">
                                <MapPin size={12} className="inline-pin" />
                                {user?.village ? `${formatVillageName(user.village)} गाँव के निवासी` : "MeraGaon App पर आपका स्वागत है"}
                            </p>
                        </div>
                        {user?.role && (user.role === "admin" || user.role === "superadmin") && (
                            <span className="admin-status-badge">
                                <UserCheck size={12} style={{ marginRight: 4 }} />
                                व्यवस्थापक
                            </span>
                        )}
                    </div>

                    {/* 5. Dashboard Hero Section Today's Status */}
                    <div className="banner-today-status">
                        <h4 className="today-status-title">आज की स्थिति</h4>
                        <div className="today-status-grid">
                            <div className="today-status-item">
                                <span className="today-icon">🌦</span>
                                <span className="today-value">{weather ? weather.temp : "43°C"}</span>
                            </div>
                            <div className="today-status-item">
                                <span className="today-icon">📢</span>
                                <span className="today-value">
                                    {stats.notices > 0 ? `${stats.notices} नई सूचना` : "1 नई सूचना"}
                                </span>
                            </div>
                            <div className="today-status-item">
                                <span className="today-icon">🌾</span>
                                <span className="today-value">
                                    {stats.diagnoses > 0 ? `${stats.diagnoses} फसल रिपोर्ट` : "3 फसल रिपोर्ट"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PWA Install Banner */}
            {deferredPrompt && (
                <div className="install-banner animated">
                    <div className="install-text">
                        <h4>अपना गाँव ऐप इंस्टॉल करें</h4>
                        <p>फास्ट और आसान उपयोग के लिए होम स्क्रीन पर जोड़ें</p>
                    </div>
                    <button className="btn btn-primary btn-install" onClick={handleInstallApp}>
                        <Download size={14} style={{ marginRight: 6 }} />
                        इंस्टॉल करें
                    </button>
                </div>
            )}

            {/* 1. WEATHER CARD */}
            {weather ? (
                <Link to="/advice" className={`dashboard-large-card weather-card-large animated ${getWeatherClass(weather.condition)}`}>
                    <div className="card-large-header">
                        <div className="header-left">
                            {getWeatherIcon(weather.condition)}
                            <div>
                                <h3>मौसम व कृषि सलाह</h3>
                                <span className="weather-location-sub">
                                    📍 {isGpsMode ? `${weather.city} (लाइव)` : `${formatVillageName(weather.city)} (गाँव)`}
                                </span>
                            </div>
                        </div>
                        <div className="header-right-actions" onClick={(e) => e.stopPropagation()}>
                            {/* GPS Detect Location Button */}
                            <button 
                                type="button"
                                className={`btn-weather-refresh ${isDetectingLocation ? "spinning" : ""} ${isGpsMode ? "gps-active" : ""}`} 
                                onClick={handleDetectLocation}
                                title={isGpsMode ? "गाँव का मौसम देखें" : "मेरी लाइव लोकेशन का मौसम देखें"}
                                style={{ marginRight: 8 }}
                            >
                                <MapPin size={15} />
                            </button>

                            {/* Weather Refresh Button */}
                            <button 
                                type="button"
                                className={`btn-weather-refresh ${isRefreshingWeather ? "spinning" : ""}`} 
                                onClick={handleRefreshWeather}
                                title="मौसम रिफ्रेश करें"
                                style={{ marginRight: 8 }}
                            >
                                <RefreshCcw size={15} />
                            </button>
                            <ArrowUpRight size={20} className="arrow-icon" onClick={() => navigate("/advice")} />
                        </div>
                    </div>
                    <div className="weather-card-body">
                        <div className="weather-card-temp-row">
                            <span className="weather-large-temp">{weather.temp}</span>
                            <div className="weather-large-meta">
                                <span className="weather-large-condition">{weather.condition}</span>
                                <div className="weather-stats-mini">
                                    <span><Droplets size={12} style={{ marginRight: 2 }} /> {weather.humidity}</span>
                                    <span><Wind size={12} style={{ marginRight: 2 }} /> {weather.windSpeed}</span>
                                </div>
                            </div>
                        </div>
                        {weather.advice && (
                            <div className="weather-large-advice">
                                <span className="advice-badge">कृषि सलाह</span>
                                <p>🌾 {weather.advice}</p>
                            </div>
                        )}
                    </div>
                </Link>
            ) : (
                <div className="dashboard-large-card weather-card-large animated" style={{ minHeight: 140, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "var(--radius-md)", marginBottom: 16 }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, color: "var(--text-secondary)" }}>
                        <RefreshCcw size={22} className="spinning" />
                        <span style={{ fontSize: 13, fontWeight: 500 }}>मौसम की जानकारी लोड हो रही है...</span>
                    </div>
                </div>
            )}

            {/* 1. Quick Stats Row */}
            <div className="quick-stats-row animated">
                <Link to="/complaints" className="quick-stat-card complaint-stat">
                    <span className="stat-emoji">📝</span>
                    <div className="stat-info">
                        <span className="stat-number">{stats.complaints || 5}</span>
                        <span className="stat-label">शिकायतें</span>
                    </div>
                </Link>
                <Link to="/diagnosis" className="quick-stat-card diagnosis-stat">
                    <span className="stat-emoji">🌾</span>
                    <div className="stat-info">
                        <span className="stat-number">{stats.diagnoses || 3}</span>
                        <span className="stat-label">फसल जांच</span>
                    </div>
                </Link>
                <Link to="/notices" className="quick-stat-card notices-stat">
                    <span className="stat-emoji">📢</span>
                    <div className="stat-info">
                        <span className="stat-number">{stats.notices || 12}</span>
                        <span className="stat-label">सूचनाएं</span>
                    </div>
                </Link>
            </div>

            {/* 2. LATEST NOTICE CARD */}
            <Link to="/notices" className="dashboard-large-card notice-card-large animated">
                <div className="card-large-header">
                    <div className="header-left">
                        <div className="bell-container">
                            <Bell size={24} className="bell-icon-pulse" />
                            <span className="bell-badge-dot"></span>
                        </div>
                        <h3>नवीनतम सूचना</h3>
                    </div>
                    <ArrowUpRight size={20} className="arrow-icon" />
                </div>
                {latestNotice ? (
                    <div className="notice-card-body">
                        <div className="notice-header-row">
                            <h4 className="notice-large-title">{latestNotice.title}</h4>
                            <span className="notice-date-tag">
                                <Calendar size={12} style={{ marginRight: 4 }} />
                                {formatDate(latestNotice.createdAt)}
                            </span>
                        </div>
                        <p className="notice-large-desc">{latestNotice.description.substring(0, 100)}...</p>
                        <span className="notice-action-link">पूर्ण विवरण पढ़ें →</span>
                    </div>
                ) : (
                    <div className="notice-card-body">
                        <p className="notice-large-desc">अभी बोर्ड पर कोई नई सूचना नहीं है।</p>
                    </div>
                )}
            </Link>

            {/* Grid of Action Cards */}
            <div className="services-grid">
                {/* 3. COMPLAINT CARD */}
                <Link to="/complaints" className="service-card complaint-card animated">
                    <div className="service-icon-wrapper">
                        <MessageSquare size={22} />
                    </div>
                    <div className="service-content">
                        <h4>शिकायत निवारण</h4>
                        <p>सड़क, पानी, बिजली संबंधी शिकायतें</p>
                        {stats.complaints > 0 ? (
                            <span className="service-badge-count danger">
                                {stats.complaints} दर्ज शिकायतें
                            </span>
                        ) : (
                            <span className="service-badge-action">नया दर्ज करें</span>
                        )}
                    </div>
                </Link>

                {/* 4. CROP DIAGNOSIS CARD */}
                <Link to="/diagnosis" className="service-card diagnosis-card animated">
                    <div className="service-icon-wrapper">
                        <Sprout size={22} />
                    </div>
                    <div className="service-content">
                        <h4>फसल रोग जांच</h4>
                        <p>फोटो भेजें, तुरंत पाएं समाधान</p>
                        {stats.diagnoses > 0 ? (
                            <span className="service-badge-count success">
                                {stats.diagnoses} फसल जांचे
                            </span>
                        ) : (
                            <span className="service-badge-action">जांच शुरू करें</span>
                        )}
                    </div>
                </Link>

                {/* 5. SCHEMES CARD */}
                <Link to="/schemes" className="service-card schemes-card animated">
                    <div className="service-icon-wrapper">
                        <Award size={22} />
                    </div>
                    <div className="service-content">
                        <h4>सरकारी योजनाएं</h4>
                        <p>पात्रता व आवेदन प्रक्रिया</p>
                        {latestScheme ? (
                            <div className="service-subtext-latest">
                                <span className="label">ताज़ा:</span>
                                <span className="name">{latestScheme.name}</span>
                            </div>
                        ) : (
                            <span className="service-badge-action">योजनाएं देखें</span>
                        )}
                    </div>
                </Link>

                {/* 6. EMERGENCY CARD (RED FLOATING STYLE) */}
                <Link to="/emergency" className="service-card emergency-card animated">
                    <div className="service-icon-wrapper">
                        <PhoneCall size={22} />
                    </div>
                    <div className="service-content">
                        <h4>आपातकालीन संपर्क</h4>
                        <p>प्रधान, पुलिस व अस्पताल डायल</p>
                        <span className="service-badge-action warning">डायरेक्ट कॉल</span>
                    </div>
                </Link>

                {/* 7. DIRECTORY CARD */}
                <Link to="/directory" className="service-card directory-card animated">
                    <div className="service-icon-wrapper">
                        <BookOpen size={22} />
                    </div>
                    <div className="service-content">
                        <h4>ग्राम निर्देशिका</h4>
                        <p>लोकल मिस्त्री व पेशेवरों की सूची</p>
                        <span className="service-badge-action">खोजें</span>
                    </div>
                </Link>
            </div>
        </div>
    );
};

export default Dashboard;


