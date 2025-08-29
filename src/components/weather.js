import React, { useState, useEffect } from "react";
import "./Weather.css";

function Weather() {
  const [city, setCity] = useState(""); // to store user input
  const [weather, setWeather] = useState(null); // to store weather data
  const [loading, setLoading] = useState(false); // to track loading state
  const [error, setError] = useState(null); // to store error messages
  const [theme, setTheme] = useState("default"); // for theme switching

  // Access API key from environment variable
  const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;

  // Set theme based on weather condition when weather data changes
  useEffect(() => {
    if (weather && weather.weather && weather.weather[0]) {
      const condition = weather.weather[0].main.toLowerCase();
      if (condition.includes("rain") || condition.includes("drizzle")) {
        setTheme("rainy");
      } else if (condition.includes("sun") || condition.includes("clear")) {
        setTheme("sunny");
      } else {
        setTheme("default");
      }
    }
  }, [weather]);

  // Function to toggle theme manually
  const toggleTheme = () => {
    const themes = ["default", "dark", "sunny", "rainy"];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  // Function to fetch weather
  const getWeather = async (e) => {
    e.preventDefault(); // Prevent form submission default behavior
    
    if (!city) {
      setError("Please enter a city name");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch weather data");
      }
      
      setWeather(data);
      setError(null);
    } catch (error) {
      console.error("Error fetching weather:", error);
      setWeather(null);
      setError(
        error.message === "city not found" 
          ? "City not found. Please check spelling and try again."
          : "Error fetching weather data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Function to get weather icon based on condition
  const getWeatherEmoji = () => {
    if (!weather || !weather.weather) return "🌍";
    
    const condition = weather.weather[0].main.toLowerCase();
    if (condition.includes("cloud")) return "☁️";
    if (condition.includes("rain")) return "🌧️";
    if (condition.includes("snow")) return "❄️";
    if (condition.includes("clear")) return "☀️";
    if (condition.includes("thunder")) return "⛈️";
    if (condition.includes("mist") || condition.includes("fog")) return "🌫️";
    return "🌦️";
  };

  return (
    <div className={`weather-container ${theme}-theme`}>
      <button className="theme-toggle" onClick={toggleTheme}>
        Change Theme
      </button>
      
      <h1>🌦️ Weather App</h1>
      
      <form onSubmit={getWeather} className="search-container">
        <input
          type="text"
          className="city-input"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button type="submit" className="search-button">
          Get Weather
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}
      
      {loading ? (
        <div className="loader"></div>
      ) : weather && weather.main ? (
        <div className="weather-info">
          <h2>{weather.name}, {weather.sys.country}</h2>
          <div className="weather-icon">{getWeatherEmoji()}</div>
          <div className="weather-data">
            <p>🌡️ Temperature: {weather.main.temp} °C</p>
            <p>🌡️ Feels like: {weather.main.feels_like} °C</p>
            <p>💧 Humidity: {weather.main.humidity}%</p>
            <p>🌬️ Wind Speed: {weather.wind.speed} m/s</p>
            <p>☁️ Condition: {weather.weather[0].description}</p>
            <p>🧭 Pressure: {weather.main.pressure} hPa</p>
          </div>
        </div>
      ) : (
        <p>Enter a city to get weather 🌍</p>
      )}
    </div>
  );
}

export default Weather;
