// 1. CONFIGURATION
const API_KEY = "e2e0dab84070f216316af0ece09fa186";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// 2. DOM ELEMENTS
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const loader = document.getElementById("loader");
const errorBox = document.getElementById("error-box");
const errorMessage = document.getElementById("error-message");
const weatherCard = document.getElementById("weather-card");

// UI Data Fields
const cityNameEl = document.getElementById("city-name");
const weatherDescEl = document.getElementById("weather-desc");
const weatherIconEl = document.getElementById("weather-icon");
const temperatureEl = document.getElementById("temperature");
const feelsLikeEl = document.getElementById("feels-like");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("wind-speed");

// 3. UI STATE HELPERS
function showLoading() {
  loader.classList.remove("hidden");
  errorBox.classList.add("hidden");
  weatherCard.classList.add("hidden");
}

function showError(message) {
  loader.classList.add("hidden");
  weatherCard.classList.add("hidden");
  errorMessage.textContent = message;
  errorBox.classList.remove("hidden");
}

function showWeather(data) {
  loader.classList.add("hidden");
  errorBox.classList.add("hidden");

  // Inject API values into the DOM
  cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
  weatherDescEl.textContent = data.weather[0].description;
  weatherIconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherIconEl.alt = data.weather[0].description;

  temperatureEl.textContent = `${Math.round(data.main.temp)}°C`;
  feelsLikeEl.textContent = `${Math.round(data.main.feels_like)}°C`;
  humidityEl.textContent = `${data.main.humidity}%`;

  // Convert wind speed from m/s to km/h
  const windKmh = (data.wind.speed * 3.6).toFixed(1);
  windSpeedEl.textContent = `${windKmh} km/h`;

  weatherCard.classList.remove("hidden");
}

// 4. ASYNC FETCH HANDLER
async function fetchWeather(city) {
  showLoading();

  try {
    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const response = await fetch(url);

    // Handle HTTP errors (e.g., 404 City Not Found or 401 Invalid API Key)
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Could not find weather for "${city}". Check the spelling and try again.`);
      } else if (response.status === 401) {
        throw new Error("Invalid or inactive API key. Please check your OpenWeatherMap API key.");
      } else {
        throw new Error(`Server error (${response.status}). Please try again later.`);
      }
    }

    const data = await response.json();
    showWeather(data);

  } catch (error) {
    // Handles both thrown HTTP errors and offline/network failures
    if (error.name === "TypeError") {
      showError("Network error. Please check your internet connection.");
    } else {
      showError(error.message);
    }
  }
}

// 5. EVENT LISTENERS
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    fetchWeather(city);
  }
});

// Load a default city on startup so the page isn't blank
window.addEventListener("DOMContentLoaded", () => {
  fetchWeather("Faisalabad");
});