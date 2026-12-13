
// ==========================================
// WEATHER FORECAST APPLICATION
// REAL OPENWEATHERMAP API INTEGRATION
// ==========================================


// 1. API CONFIGURATION

const API_KEY = window.OPENWEATHER_API_KEY;

const BASE_URL = "https://api.openweathermap.org/data/2.5";


// 2. SELECT HTML ELEMENTS

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");

const cityName = document.getElementById("city-name");
const currentDate = document.getElementById("current-date");
const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weather-icon");
const weatherDescription = document.getElementById("weather-description");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const forecastContainer =
    document.getElementById("forecast-container");

const searchHistory =
    document.getElementById("search-history");

const celsiusBtn = document.getElementById("celsius-btn");
const fahrenheitBtn = document.getElementById("fahrenheit-btn");

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("error-message");


// 3. APPLICATION VARIABLES

let currentUnit = "C";
let currentWeatherData = null;
let forecastData = null;
let recentCities = [];


// 4. LOADING MESSAGE

function showLoading() {

    loading.hidden = false;
    errorMessage.hidden = true;

}


// 5. ERROR MESSAGE

function showError(message) {

    errorMessage.textContent = message;
    errorMessage.hidden = false;

}


// 6. HIDE LOADING MESSAGE

function hideLoading() {

    loading.hidden = true;

}


// 7. FETCH API DATA

async function fetchWeatherData(params) {

    if (!API_KEY || API_KEY === "PASTE_YOUR_API_KEY_HERE") {
        throw new Error("Please add your API key in config.js.");
    }

    const query = new URLSearchParams({
        ...params,
        appid: API_KEY,
        units: "metric"
    });

    const currentURL =
        `${BASE_URL}/weather?${query}`;

    const forecastURL =
        `${BASE_URL}/forecast?${query}`;

    async function getJSON(url) {

        const response = await fetch(url);

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Unable to fetch weather information."
            );

        }

        return data;

    }

    const [current, forecast] = await Promise.all([
        getJSON(currentURL),
        getJSON(forecastURL)
    ]);

    currentWeatherData = current;
    forecastData = forecast;

    displayCurrentWeather(current);

    displayForecast(forecast);

    addSearchHistory(current.name);

}


// 8. SEARCH WEATHER BY CITY

async function searchCity(city) {

    if (!city.trim()) {

        showError("Please enter a city name.");

        return;

    }

    showLoading();

    try {

        await fetchWeatherData({
            q: city.trim()
        });

    } catch (error) {

        showError(error.message);

    } finally {

        hideLoading();

    }

}


// 9. DISPLAY CURRENT WEATHER

function displayCurrentWeather(data) {

    cityName.textContent =
        `${data.name}, ${data.sys.country}`;

    const localDate = new Date(
        (data.dt + data.timezone) * 1000
    );

    currentDate.textContent =
        localDate.toUTCString().slice(0, 22);

    updateTemperature();

    weatherDescription.textContent =
        data.weather[0].description;

    weatherIcon.innerHTML = `
        <img
            src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png"
            alt="${data.weather[0].description}"
            style="width: 85px; height: 85px;"
        >
    `;

    humidity.textContent =
        data.main.humidity + "%";

    windSpeed.textContent =
        (data.wind.speed * 3.6).toFixed(1) + " km/h";

    pressure.textContent =
        data.main.pressure + " hPa";

    visibility.textContent =
        (data.visibility / 1000).toFixed(1) + " km";

    sunrise.textContent =
        formatTime(data.sys.sunrise, data.timezone);

    sunset.textContent =
        formatTime(data.sys.sunset, data.timezone);

}


// 10. FORMAT SUNRISE AND SUNSET TIME

function formatTime(timestamp, timezone) {

    const date = new Date(
        (timestamp + timezone) * 1000
    );

    return date.toISOString().slice(11, 16);

}


// 11. TEMPERATURE CONVERSION

function updateTemperature() {

    if (!currentWeatherData) return;

    let temp = currentWeatherData.main.temp;

    if (currentUnit === "F") {

        temp = (temp * 9 / 5) + 32;

    }

    temperature.textContent =
        Math.round(temp) + "°" + currentUnit;

}


// 12. CELSIUS BUTTON

celsiusBtn.addEventListener("click", function() {

    currentUnit = "C";

    updateTemperature();

    if (forecastData) {
        displayForecast(forecastData);
    }

});


// 13. FAHRENHEIT BUTTON

fahrenheitBtn.addEventListener("click", function() {

    currentUnit = "F";

    updateTemperature();

    if (forecastData) {
        displayForecast(forecastData);
    }

});


// 14. DISPLAY FIVE DAY FORECAST

function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const dailyForecast = {};

    data.list.forEach(function(item) {

        const date = item.dt_txt.split(" ")[0];

        const hour = Number(item.dt_txt.slice(11, 13));

        const distanceFromNoon = Math.abs(hour - 12);

        if (
            !dailyForecast[date] ||
            distanceFromNoon < dailyForecast[date].distance
        ) {

            dailyForecast[date] = {
                item: item,
                distance: distanceFromNoon
            };

        }

    });

    const days = Object.values(dailyForecast).slice(0, 5);

    days.forEach(function(day) {

        const item = day.item;

        let temp = item.main.temp;

        if (currentUnit === "F") {

            temp = (temp * 9 / 5) + 32;

        }

        const date = new Date(
            item.dt_txt.replace(" ", "T")
        );

        const dayName = date.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${dayName}</h3>

            <div class="forecast-icon">
                <img
                    src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png"
                    alt="${item.weather[0].description}"
                >
            </div>

            <p>${Math.round(temp)}°${currentUnit}</p>

            <p>${item.weather[0].description}</p>

        `;

        forecastContainer.appendChild(card);

    });

}


// 15. SEARCH BUTTON

searchBtn.addEventListener("click", function() {

    const city = cityInput.value.trim();

    searchCity(city);

    cityInput.value = "";

});


// 16. SEARCH USING ENTER KEY

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        const city = cityInput.value.trim();

        searchCity(city);

        cityInput.value = "";

    }

});


// 17. SEARCH HISTORY

function addSearchHistory(city) {

    recentCities = recentCities.filter(function(item) {

        return item.toLowerCase() !== city.toLowerCase();

    });

    recentCities.unshift(city);

    recentCities = recentCities.slice(0, 5);

    localStorage.setItem(
        "weatherSearchHistory",
        JSON.stringify(recentCities)
    );

    displaySearchHistory();

}


// 18. DISPLAY SEARCH HISTORY

function displaySearchHistory() {

    searchHistory.innerHTML = "";

    recentCities.forEach(function(city) {

        const li = document.createElement("li");

        li.textContent = city;

        li.style.cursor = "pointer";

        li.addEventListener("click", function() {

            searchCity(city);

        });

        searchHistory.appendChild(li);

    });

}


// 19. LOAD SAVED SEARCH HISTORY

function loadSearchHistory() {

    const savedHistory = localStorage.getItem(
        "weatherSearchHistory"
    );

    if (savedHistory) {

        try {

            recentCities = JSON.parse(savedHistory);

            if (!Array.isArray(recentCities)) {
                recentCities = [];
            }

        } catch {

            recentCities = [];

        }

    }

    displaySearchHistory();

}


// 20. MY LOCATION BUTTON

locationBtn.addEventListener("click", function() {

    if (!navigator.geolocation) {

        showError("Geolocation is not supported by your browser.");

        return;

    }

    showLoading();

    navigator.geolocation.getCurrentPosition(

        async function(position) {

            const latitude = position.coords.latitude;

            const longitude = position.coords.longitude;

            try {

                await fetchWeatherData({

                    lat: latitude,
                    lon: longitude

                });

            } catch (error) {

                showError(error.message);

            } finally {

                hideLoading();

            }

        },

        function(error) {

            hideLoading();

            if (error.code === 1) {

                showError("Location permission was denied.");

            } else {

                showError("Unable to get your current location.");

            }

        }

    );

});


// 21. INITIALIZE APPLICATION

loadSearchHistory();

searchCity("Nellore");

function updateWeatherTheme(condition) {
    document.body.classList.remove(
        "weather-clear",
        "weather-clouds",
        "weather-rain",
        "weather-snow",
        "weather-thunderstorm",
        "weather-mist"
    );

    const weather = condition.toLowerCase();

    if (weather.includes("clear")) {
        document.body.classList.add("weather-clear");
    } else if (weather.includes("cloud")) {
        document.body.classList.add("weather-clouds");
    } else if (weather.includes("rain") || weather.includes("drizzle")) {
        document.body.classList.add("weather-rain");
    } else if (weather.includes("snow")) {
        document.body.classList.add("weather-snow");
    } else if (weather.includes("thunderstorm")) {
        document.body.classList.add("weather-thunderstorm");
    } else {
        document.body.classList.add("weather-mist");
    }
}
