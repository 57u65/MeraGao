import React, { useContext, useEffect, useState } from "react";
import { CloudSun, Search, Droplets, Wind, Thermometer, ShieldAlert } from "lucide-react";
import { AuthContext, API_URL } from "../context/AuthContext";
import "./WeatherAdvice.css";

const WeatherAdvice = () => {
    const { user, token } = useContext(AuthContext);
    const [city, setCity] = useState(user?.village || "Varanasi");
    const [searchInput, setSearchInput] = useState("");
    const [weatherData, setWeatherData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchWeather = async (targetCity) => {
        setIsLoading(true);
        setError("");
        try {
            const res = await fetch(`${API_URL}/weather/${encodeURIComponent(targetCity)}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to fetch weather");
            setWeatherData(data);
        } catch (err) {
            setError("मौसम की जानकारी प्राप्त करने में विफल। सही शहर का नाम लिखें।");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchWeather(city);
        }
    }, [token, city]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            setCity(searchInput.trim());
            fetchWeather(searchInput.trim());
        }
    };

    return (
        <div className="weather-container animated">
            <div className="page-header">
                <CloudSun size={24} className="header-icon weather-icon" />
                <h2>मौसम व कृषि सलाह (Weather & Advice)</h2>
            </div>

            {/* City search */}
            <form onSubmit={handleSearch} className="search-form">
                <div className="search-wrapper">
                    <Search className="search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="अपने जिले या शहर का नाम लिखें (e.g. Varanasi)"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="search-input"
                    />
                    <button type="submit" className="btn-search-submit">खोजें</button>
                </div>
            </form>

            {isLoading ? (
                <div className="loading-spinner">मौसम लोड हो रहा है...</div>
            ) : error ? (
                <div className="error-message">{error}</div>
            ) : weatherData ? (
                <div className="weather-content animated">
                    <div className="card weather-details-card">
                        <div className="weather-card-header">
                            <span className="location-name">📍 {weatherData.city || city}</span>
                            <span className="weather-desc-badge">{weatherData.weather}</span>
                        </div>

                        <div className="weather-main-row">
                            <div className="temp-section">
                                <Thermometer className="temp-icon" size={28} />
                                <span className="current-temp">{weatherData.temperature}</span>
                            </div>
                        </div>

                        <div className="weather-stats-grid">
                            <div className="stat-box">
                                <Droplets size={18} className="stat-icon humidity-icon" />
                                <div className="stat-info">
                                    <span className="stat-label">नमी (Humidity)</span>
                                    <span className="stat-val">{weatherData.humidity}</span>
                                </div>
                            </div>
                            <div className="stat-box">
                                <Wind size={18} className="stat-icon wind-icon" />
                                <div className="stat-info">
                                    <span className="stat-label">हवा की गति (Wind)</span>
                                    <span className="stat-val">{weatherData.windSpeed}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Agriculture Advice Card */}
                    <div className="card advice-details-card">
                        <div className="advice-header">
                            <ShieldAlert className="advice-alert-icon" size={20} />
                            <h3>कृषि वैज्ञानिक सलाह (Farmer Advisory)</h3>
                        </div>
                        <p className="advice-main-text">{weatherData.agricultureAdvice}</p>

                        <div className="general-tips">
                            <h4>सामान्य कृषि सुझाव:</h4>
                            <ul>
                                <li>सिंचाई हमेशा सुबह या शाम के ठंडे समय में करें।</li>
                                <li>फसलों में कीटों के प्रकोप से बचने के लिए नियमित निरीक्षण करें।</li>
                                <li>जैविक खादों और कम्पोस्ट का अधिक उपयोग करें ताकि मिट्टी स्वस्थ रहे।</li>
                            </ul>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default WeatherAdvice;
