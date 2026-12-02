
/* =================================
   ATMOSPHERE WEATHER DASHBOARD
   JAVASCRIPT
================================= */

// 1. GET HTML ELEMENTS

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusMessage = document.getElementById("status-message");

const cityName = document.getElementById("city-name");
const weatherDate = document.getElementById("weather-date");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weather-description");
const weatherIcon = document.getElementById("weather-icon");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const feelsLike = document.getElementById("feels-like");

const addFavoriteButton = document.getElementById("add-favorite");
const favoriteCitiesContainer = document.getElementById("favorite-cities");

const hourlyForecast = document.getElementById("hourly-forecast");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const aqiValue = document.getElementById("aqi-value");
const aqiCategory = document.getElementById("aqi-category");
const pm25 = document.getElementById("pm25");
const pm10 = document.getElementById("pm10");

const alertsContainer = document.getElementById("weather-alerts");

let currentCity = null;


// 2. STATUS MESSAGE

function setStatus(message, type = "") {
    statusMessage.textContent = message;

    statusMessage.classList.remove(
        "status-error",
        "status-success",
        "status-loading"
    );

    if (type) {
        statusMessage.classList.add(`status-${type}`);
    }
}


// 3. RESET OLD WEATHER DATA

function resetWeatherDisplay() {
    currentCity = null;

    cityName.textContent = "Loading city...";
    weatherDate.textContent = "--";
    temperature.textContent = "--°C";
    weatherDescription.textContent = "Fetching weather...";
    weatherIcon.textContent = "🌍";
    weatherIcon.className = "weather-icon";

    humidity.textContent = "--%";
    windSpeed.textContent = "-- km/h";
    feelsLike.textContent = "--°C";

    sunrise.textContent = "--:--";
    sunset.textContent = "--:--";

    hourlyForecast.textContent = "Loading forecast...";

    aqiValue.textContent = "--";
    aqiCategory.textContent = "Loading...";
    pm25.textContent = "--";
    pm10.textContent = "--";

    alertsContainer.textContent = "Checking weather alerts...";

    document.body.classList.remove(
        "weather-clear",
        "weather-cloudy",
        "weather-rainy",
        "weather-snowy",
        "weather-stormy",
        "weather-night"
    );
}


// 4. WEATHER CONDITION MAPPING

function getWeatherCondition(code) {
    if (code === 0) return ["Clear Sky", "☀️"];
    if (code === 1) return ["Mainly Clear", "🌤️"];
    if (code === 2) return ["Partly Cloudy", "⛅"];
    if (code === 3) return ["Overcast", "☁️"];

    if (code === 45 || code === 48) {
        return ["Foggy", "🌫️"];
    }

    if (code >= 51 && code <= 57) {
        return ["Drizzle", "🌦️"];
    }

    if (code >= 61 && code <= 67) {
        return ["Rainy", "🌧️"];
    }

    if (code >= 71 && code <= 77) {
        return ["Snowy", "❄️"];
    }

    if (code >= 80 && code <= 82) {
        return ["Rain Showers", "🌧️"];
    }

    if (code === 85 || code === 86) {
        return ["Snow Showers", "🌨️"];
    }

    if (code >= 95) {
        return ["Thunderstorm", "⛈️"];
    }

    return ["Unknown Conditions", "🌍"];
}


// 5. GET CITY COORDINATES

async function getCityCoordinates(city) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch city information. Try again.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please check the spelling.");
    }

    return data.results[0];
}


// 6. GET WEATHER DATA

async function getWeatherData(latitude, longitude) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=sunrise,sunset&forecast_hours=24&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data. Try again.");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Weather information is currently unavailable.");
    }

    return data;
}


// 7. UPDATE WEATHER BACKGROUND


function updateAtmosphere(code, isDay) {
    const weatherClasses = [
        "weather-clear",
        "weather-cloudy",
        "weather-rainy",
        "weather-snowy",
        "weather-stormy",
        "weather-night"
    ];

    document.body.classList.remove(...weatherClasses);

    // Stormy weather
    if (code >= 95) {
        document.body.classList.add("weather-stormy");
    }

    // Snowy weather
    else if (
        (code >= 71 && code <= 77) ||
        code === 85 || code === 86
    ) {
        document.body.classList.add("weather-snowy");
    }

    // Rainy weather
    else if (
        (code >= 51 && code <= 67) ||
        (code >= 80 && code <= 82)
    ) {
        document.body.classList.add("weather-rainy");
    }

    // Night background
    else if (!isDay) {
        document.body.classList.add("weather-night");
    }

    // Cloudy weather
    else if (
        code === 2 || code === 3 ||
        code === 45 || code === 48
    ) {
        document.body.classList.add("weather-cloudy");
    }

    // Clear weather
    else {
        document.body.classList.add("weather-clear");
    }
}



// 8. DISPLAY CURRENT WEATHER

function displayWeather(city, data) {
    currentCity = city;

    const current = data.current;

    if (data.daily?.sunrise?.[0]) {
        sunrise.textContent = data.daily.sunrise[0].split("T")[1];
    }

    if (data.daily?.sunset?.[0]) {
        sunset.textContent = data.daily.sunset[0].split("T")[1];
    }

    const [condition, icon] =
        getWeatherCondition(current.weather_code);

    cityName.textContent = `${city.name}, ${city.country}`;

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherDescription.textContent = condition;
    weatherIcon.textContent = icon;

    weatherIcon.className = "weather-icon";

    if (current.weather_code >= 95) {
        weatherIcon.classList.add("icon-stormy");
    } else if (
        (current.weather_code >= 71 && current.weather_code <= 77) ||
        current.weather_code === 85 ||
        current.weather_code === 86
    ) {
        weatherIcon.classList.add("icon-snowy");
    } else if (
        (current.weather_code >= 51 && current.weather_code <= 67) ||
        (current.weather_code >= 80 && current.weather_code <= 82)
    ) {
        weatherIcon.classList.add("icon-rainy");
    } else if (
        current.weather_code >= 1 && current.weather_code <= 48
    ) {
        weatherIcon.classList.add("icon-cloudy");
    } else {
        weatherIcon.classList.add("icon-sunny");
    }

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    weatherDate.textContent =
        `Local time: ${current.time.replace("T", " ")}`;

    updateAtmosphere(
        current.weather_code,
        current.is_day
    );
}


// 9. DISPLAY 24-HOUR FORECAST

function displayHourlyForecast(data) {
    const hourly = data.hourly;

    if (!hourly || !hourly.time || !hourly.temperature_2m) {
        hourlyForecast.textContent = "Forecast unavailable.";
        return;
    }

    hourlyForecast.innerHTML = "";

    const count = Math.min(24, hourly.time.length);

    for (let i = 0; i < count; i++) {
        const time = hourly.time[i].split("T")[1];
        let hour = Number(time.split(":")[0]);

        const period = hour >= 12 ? "PM" : "AM";
        hour = hour % 12 || 12;

        const [condition, icon] =
            getWeatherCondition(hourly.weather_code[i]);

        const card = document.createElement("div");
        card.className = "hour-card";

        card.innerHTML = `
            <p class="hour-time">${hour} ${period}</p>
            <span class="hour-icon">${icon}</span>
            <p class="hour-temperature">
                ${Math.round(hourly.temperature_2m[i])}°C
            </p>
            <p class="hour-condition">${condition}</p>
        `;

        hourlyForecast.appendChild(card);
    }
}


// 10. SEARCH WEATHER

async function searchWeather(city) {
    if (!city || !city.trim()) {
        setStatus("Please enter a city name.", "error");
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Loading...";

    setStatus("Fetching weather data...", "loading");

    resetWeatherDisplay();

    try {
        const cityData = await getCityCoordinates(city.trim());

        const weatherData = await getWeatherData(
            cityData.latitude,
            cityData.longitude
        );

        displayWeather(cityData, weatherData);
        displayWeatherAlerts(weatherData);
        displayHourlyForecast(weatherData);

        // Fetch air quality separately
        try {
            const airData = await getAirQualityData(
                cityData.latitude,
                cityData.longitude
            );

            displayAirQuality(airData);

        } catch (airError) {
            aqiValue.textContent = "--";
            aqiCategory.textContent = "AQI unavailable";
            pm25.textContent = "--";
            pm10.textContent = "--";
        }

        cityInput.value = cityData.name;

        setStatus("Weather updated successfully!", "success");

    } catch (error) {
        console.error("Weather error:", error);

        if (error instanceof TypeError) {
            setStatus(
                "Network error. Please check your internet connection and try again.",
                "error"
            );
        } else {
            setStatus(error.message, "error");
        }

        cityName.textContent = "Weather unavailable";
        weatherDescription.textContent = "Please try another search.";
        hourlyForecast.textContent = "Forecast unavailable.";
        alertsContainer.textContent = "Weather alerts unavailable.";

    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
}


// 11. SEARCH FORM EVENT

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        setStatus("Please enter a city name.", "error");
        cityInput.focus();
        return;
    }

    searchWeather(city);
});


// 12. FAVOURITE CITIES

function getFavoriteCities() {
    try {
        const cities = JSON.parse(
            localStorage.getItem("favoriteCities")
        );

        return Array.isArray(cities) ? cities : [];

    } catch (error) {
        return [];
    }
}


function saveFavoriteCities(cities) {
    localStorage.setItem(
        "favoriteCities",
        JSON.stringify(cities)
    );
}


function displayFavoriteCities() {
    const cities = getFavoriteCities();

    favoriteCitiesContainer.innerHTML = "";

    cities.forEach(city => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "favorite-city";
        button.textContent = `📍 ${city}`;

        button.addEventListener("click", () => {
            cityInput.value = city;
            searchWeather(city);
        });

        favoriteCitiesContainer.appendChild(button);
    });
}


addFavoriteButton.addEventListener("click", () => {
    if (!currentCity) {
        setStatus("Search for a city first.", "error");
        return;
    }

    const cities = getFavoriteCities();

    if (cities.includes(currentCity.name)) {
        setStatus("City is already in favourites.", "error");
        return;
    }

    cities.push(currentCity.name);

    saveFavoriteCities(cities);
    displayFavoriteCities();

    setStatus("City added to favourites!", "success");
});


// 13. LOAD SAVED FAVOURITES

displayFavoriteCities();


// 14. GET AIR QUALITY DATA

async function getAirQualityData(latitude, longitude) {
    const url =
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm2_5,pm10&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Air quality data unavailable.");
    }

    return await response.json();
}


// 15. DISPLAY AIR QUALITY

function displayAirQuality(data) {
    const current = data.current;

    if (!current || current.us_aqi == null) {
        throw new Error("AQI data unavailable.");
    }

    const aqi = Math.round(current.us_aqi);

    aqiValue.textContent = aqi;

    pm25.textContent = current.pm2_5?.toFixed(1) ?? "--";
    pm10.textContent = current.pm10?.toFixed(1) ?? "--";

    let category = "";

    if (aqi <= 50) {
        category = "Good";
    } else if (aqi <= 100) {
        category = "Moderate";
    } else if (aqi <= 150) {
        category = "Unhealthy for Sensitive Groups";
    } else if (aqi <= 200) {
        category = "Unhealthy";
    } else if (aqi <= 300) {
        category = "Very Unhealthy";
    } else {
        category = "Hazardous";
    }

    aqiCategory.textContent = category;
}


// 16. DISPLAY WEATHER ALERTS

function displayWeatherAlerts(data) {
    const current = data.current;
    const alerts = [];

    if (current.weather_code >= 95) {
        alerts.push(
            "⛈️ Thunderstorm detected. Please stay cautious."
        );

    } else if (
        (current.weather_code >= 65 && current.weather_code <= 67) ||
        current.weather_code === 82
    ) {
        alerts.push(
            "🌧️ Heavy rain conditions detected. Carry an umbrella."
        );

    } else if (
        (current.weather_code >= 61 && current.weather_code <= 63) ||
        (current.weather_code >= 80 && current.weather_code <= 81)
    ) {
        alerts.push(
            "🌦️ Rain is expected. Consider carrying an umbrella."
        );
    }

    if (current.wind_speed_10m >= 40) {
        alerts.push(
            "💨 Strong winds detected. Take care outdoors."
        );
    }

    alertsContainer.innerHTML = "";

    if (alerts.length === 0) {
        alertsContainer.textContent =
            "✅ No weather alerts currently.";
        return;
    }

    alerts.forEach(alert => {
        const alertItem = document.createElement("p");

        alertItem.className = "weather-alert";
        alertItem.textContent = alert;

        alertsContainer.appendChild(alertItem);
    });
}


// 17. AUTOMATIC DEFAULT CITY LOAD

document.addEventListener("DOMContentLoaded", () => {
    cityInput.value = "Chennai";
    searchWeather("Chennai");
});
