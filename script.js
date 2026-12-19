const regions = {
    tashkent: { name: "Toshkent", lat: 41.31, lon: 69.28 },
    andijan: { name: "Andijon", lat: 40.78, lon: 72.34 },
    samarkand: { name: "Samarqand", lat: 39.65, lon: 66.96 },
    bukhara: { name: "Buxoro", lat: 39.77, lon: 64.42 },
    namangan: { name: "Namangan", lat: 40.99, lon: 71.67 },
    fergana: { name: "Farg‘ona", lat: 40.39, lon: 71.79 },
    nukus: { name: "Nukus", lat: 42.46, lon: 59.60 },
    qarshi: { name: "Qarshi", lat: 38.86, lon: 65.79 }
};

function getWeatherInfo(code) {
    if (code === 0) return ["☀️", "Ochiq havo"];
    if (code <= 2) return ["🌤️", "Qisman bulutli"];
    if (code === 3) return ["☁️", "Bulutli"];
    if (code <= 48) return ["🌫️", "Tuman"];
    if (code <= 57) return ["🌦️", "Mayda yomg‘ir"];
    if (code <= 67) return ["🌧️", "Yomg‘ir"];
    if (code <= 77) return ["❄️", "Qor"];
    if (code <= 82) return ["🌧️", "Jala"];
    if (code <= 86) return ["🌨️", "Qor yog‘ishi"];
    if (code >= 95) return ["⛈️", "Momaqaldiroq"];
    return ["🌥️", "O‘zgaruvchan havo"];
}

function updateClock() {
    const now = new Date();
    document.getElementById("date").textContent =
        now.toLocaleDateString("uz-UZ", {
            weekday: "long", year: "numeric", month: "long", day: "numeric"
        });
    document.getElementById("clock").textContent = now.toLocaleTimeString("uz-UZ");
}
updateClock();
setInterval(updateClock, 1000);

function changeBackground(code) {
    const body = document.body;
    body.classList.remove("sunny", "cloudy", "rainy", "snowy", "foggy");
    const oldEffect = document.getElementById("weatherEffect");
    if (oldEffect) oldEffect.remove();

    let effect = "";
    if (code <= 2) body.classList.add("sunny");
    else if (code === 3) body.classList.add("cloudy");
    else if (code <= 48) body.classList.add("foggy");
    else if (code <= 67 || (code >= 80 && code <= 82) || code >= 95) {
        body.classList.add("rainy");
        effect = "🌧️";
    } else if (code <= 86) {
        body.classList.add("snowy");
        effect = "❄️";
    }

    if (effect) {
        const layer = document.createElement("div");
        layer.id = "weatherEffect";
        for (let i = 0; i < 45; i++) {
            const particle = document.createElement("span");
            particle.className = "weather-particle";
            particle.textContent = effect;
            particle.style.left = Math.random() * 100 + "%";
            particle.style.animationDuration = (3 + Math.random() * 5) + "s";
            particle.style.animationDelay = Math.random() * 5 + "s";
            particle.style.fontSize = (12 + Math.random() * 15) + "px";
            layer.appendChild(particle);
        }
        document.body.appendChild(layer);
    }
}

function showHourly(data) {
    const container = document.getElementById("hourly");
    container.innerHTML = "";
    const currentHour = new Date().getHours();
    let shown = 0;
    for (let i = 0; i < data.time.length && shown < 8; i++) {
        const hour = new Date(data.time[i]).getHours();
        if (hour < currentHour) continue;
        const [icon] = getWeatherInfo(data.weather_code[i]);
        const card = document.createElement("div");
        card.className = "hour-card";
        card.innerHTML = `<p>${String(hour).padStart(2, "0")}:00</p>
            <div class="hour-icon">${icon}</div>
            <div class="hour-temp">${Math.round(data.temperature_2m[i])}°C</div>`;
        container.appendChild(card);
        shown++;
    }
}

function showForecast(data) {
    const container = document.getElementById("forecast");
    container.innerHTML = "";
    data.time.forEach((date, i) => {
        const [icon, description] = getWeatherInfo(data.weather_code[i]);
        const day = new Date(date).toLocaleDateString("uz-UZ", { weekday: "short" });
        const card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML = `<strong>${day}</strong>
            <div class="forecast-icon">${icon}</div>
            <p>${description}</p>
            <div class="forecast-temp">${Math.round(data.temperature_2m_max[i])}° /
            ${Math.round(data.temperature_2m_min[i])}°</div>`;
        container.appendChild(card);
    });
}

async function getWeather(regionKey) {
    const city = regions[regionKey];
    if (!city) return;
    document.getElementById("city").textContent = city.name;
    document.getElementById("description").textContent = "Ma'lumotlar yuklanmoqda...";
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Ma'lumot olishda xatolik");
        const data = await response.json();
        const current = data.current;
        const [icon, description] = getWeatherInfo(current.weather_code);
        document.getElementById("temperature").textContent = Math.round(current.temperature_2m);
        document.getElementById("icon").textContent = icon;
        document.getElementById("description").textContent = description;
        document.getElementById("humidity").textContent = current.relative_humidity_2m + "%";
        document.getElementById("wind").textContent = current.wind_speed_10m + " km/soat";
        document.getElementById("status").textContent = "Faol";
        changeBackground(current.weather_code);
        showHourly(data.hourly);
        showForecast(data.daily);
    } catch (error) {
        document.getElementById("description").textContent =
            "Ob-havo ma'lumotlarini yuklab bo‘lmadi.";
        document.getElementById("status").textContent = "Xatolik";
        console.error(error);
    }
}

const regionSelect = document.getElementById("region");
regionSelect.addEventListener("change", function () {
    getWeather(this.value);
});

const searchInput = document.getElementById("searchRegion");
searchInput.addEventListener("input", function () {
    const search = this.value.trim().toLowerCase();
    const found = Object.entries(regions).find(([key, city]) =>
        city.name.toLowerCase().includes(search)
    );
    if (found && search.length > 0) {
        regionSelect.value = found[0];
        getWeather(found[0]);
    }
});

getWeather("tashkent");
