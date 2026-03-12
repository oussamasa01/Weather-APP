import React, { useState } from "react";
import "./App.css";

export default function WeatherApp() {
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;
    const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
    
    setIsLoading(true);
    setError("");
    setWeatherData(null);
     const apiUrl = import.meta.env.VITE_API_URL;
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(
      city.trim()
    )}&days=3&aqi=no&alerts=no`;

   try {
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        setError(data?.error?.message || "City not found. Please try again.");
        return;
      }

      setWeatherData(data);
    } catch (err) {
      setError("Failed to show weather data. Check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const getBackgroundClass = () => {
    const conditionText = weatherData?.current?.condition?.text;
    const isDayValue = weatherData?.current?.is_day;

    if (!conditionText) return "bg-default is-day";

    const condition = conditionText.toLowerCase();
    const isDay = isDayValue === 1;

    let weatherClass = "bg-default";
    if (condition.includes("sunny") || condition.includes("clear")) weatherClass = "bg-sunny";
    else if (condition.includes("rain") || condition.includes("drizzle") || condition.includes("shower"))
      weatherClass = "bg-rainy";
    else if (condition.includes("snow") || condition.includes("ice") || condition.includes("sleet"))
      weatherClass = "bg-snowy";
    else if (condition.includes("cloud") || condition.includes("overcast"))
      weatherClass = "bg-cloudy";
    else if (condition.includes("mist") || condition.includes("fog") || condition.includes("haze"))
      weatherClass = "bg-foggy";
    else if (condition.includes("thunder") || condition.includes("storm"))
      weatherClass = "bg-storm";

    return isDay ? `${weatherClass} is-day` : `${weatherClass} is-night`;
  };

  const formatDay = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { weekday: "short" });
  };

  return (
    <div className={`app-container ${getBackgroundClass()}`}>
      <div className="grain" />
      <div className="weather-particles" />

      <div className="weather-card">
        <h1 className="title">Weather Conditions</h1>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-button" disabled={isLoading}>
            {isLoading ? "..." : "Search"}
          </button>
        </form>

        <div className="results-area">
          {isLoading && <p className="loading-text">Loading...</p>}
          {error && <p className="error-text">{error}</p>}

          {weatherData && !isLoading && !error && (
            <div className="weather-info">
              <h2 className="location-name">
                {weatherData?.location?.name}, {weatherData?.location?.country}
              </h2>

              <div className="weather-main">
                <img
                  src={weatherData?.current?.condition?.icon ? `https:${weatherData.current.condition.icon}` : ""}
                  alt={weatherData?.current?.condition?.text || "Weather icon"}
                  className="weather-icon"
                />
                <div className="temp-block">
                  <h3 className="temperature">{weatherData?.current?.temp_c}°C</h3>
                  <p className="feelslike">Feels like {weatherData?.current?.feelslike_c}°C</p>
                </div>
              </div>

              <p className="description">{weatherData?.current?.condition?.text}</p>

              <div className="weather-details">
                <p>
                  Humidity: <strong>{weatherData?.current?.humidity}%</strong>
                </p>
                <p>
                  Wind: <strong>{weatherData?.current?.wind_kph} km/h</strong>
                </p>
              </div>

              <div className="forecast">
                <h3 className="forecast-title">Next 3 Days</h3>

                <div className="forecast-list">
                  {weatherData?.forecast?.forecastday?.map((day) => (
                    <div key={day.date} className="forecast-card">
                      <p className="forecast-date">{formatDay(day.date)}</p>
                      <img
                        src={day?.day?.condition?.icon ? `https:${day.day.condition.icon}` : ""}
                        alt={day?.day?.condition?.text || "Forecast icon"}
                        className="forecast-icon"
                      />
                      <p className="forecast-temp">
                        {Math.round(day?.day?.maxtemp_c)}° / {Math.round(day?.day?.mintemp_c)}°
                      </p>
                      <p className="forecast-desc">{day?.day?.condition?.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
