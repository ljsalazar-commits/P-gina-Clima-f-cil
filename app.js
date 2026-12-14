
// ClimaFácil: consulta de geolocalización y pronóstico con Open-Meteo.

// ============ ELEMENTOS DEL DOCUMENTO ============
const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusMessage = document.getElementById("status-message");

const locationName = document.getElementById("location-name");
const currentTemp = document.getElementById("current-temp");
const currentIcon = document.getElementById("current-icon");
const currentDescription = document.getElementById("current-description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const updatedNote = document.getElementById("updated-note");
const forecastContainer = document.getElementById("forecast-list");

// ============ CÓDIGOS METEOROLÓGICOS ============
const weatherInfo = {
  0: ["Despejado", "☀️", "🌙"],
  1: ["Mayormente despejado", "🌤️", "🌙"],
  2: ["Parcialmente nublado", "⛅", "☁️"],
  3: ["Nublado", "☁️", "☁️"],
  45: ["Niebla", "🌫️", "🌫️"],
  48: ["Niebla con escarcha", "🌫️", "🌫️"],
  51: ["Llovizna ligera", "🌦️", "🌧️"],
  53: ["Llovizna moderada", "🌦️", "🌧️"],
  55: ["Llovizna intensa", "🌧️", "🌧️"],
  56: ["Llovizna helada ligera", "🌧️", "🌧️"],
  57: ["Llovizna helada intensa", "🌧️", "🌧️"],
  61: ["Lluvia ligera", "🌧️", "🌧️"],
  63: ["Lluvia moderada", "🌧️", "🌧️"],
  65: ["Lluvia intensa", "🌧️", "🌧️"],
  66: ["Lluvia helada ligera", "🌧️", "🌧️"],
  67: ["Lluvia helada intensa", "🌧️", "🌧️"],
  71: ["Nieve ligera", "🌨️", "🌨️"],
  73: ["Nieve moderada", "❄️", "❄️"],
  75: ["Nieve intensa", "❄️", "❄️"],
  77: ["Granos de nieve", "❄️", "❄️"],
  80: ["Chubascos ligeros", "🌦️", "🌧️"],
  81: ["Chubascos moderados", "🌧️", "🌧️"],
  82: ["Chubascos intensos", "⛈️", "⛈️"],
  85: ["Nevadas ligeras", "🌨️", "🌨️"],
  86: ["Nevadas intensas", "❄️", "❄️"],
  95: ["Tormenta", "⛈️", "⛈️"],
  96: ["Tormenta con granizo ligero", "⛈️", "⛈️"],
  99: ["Tormenta con granizo intenso", "⛈️", "⛈️"]
};

// ============ IDENTIFICAR EL ESTADO DEL CLIMA ============
function weatherFor(code, isDay = true) {

  const weather = weatherInfo[code] || [
    "Condiciones variables",
    "🌤️",
    "☁️"
  ];

  return {
    description: weather[0],
    icon: isDay ? weather[1] : weather[2]
  };

}

// ============ FORMATO DE LOS DÍAS ============
function dayName(dateString, index) {

  if (index === 0) return "Hoy";
  if (index === 1) return "Mañana";

  const date = new Date(`${dateString}T12:00:00`);

  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long"
  }).format(date);

}

// ============ MOSTRAR MENSAJES ============
function showStatus(message, type = "") {

  statusMessage.textContent = message;

  statusMessage.className = "status-message";

  if (type) {
    statusMessage.classList.add(type);
  }

}

// ============ MOSTRAR EL PRONÓSTICO ============
function showForecast(daily) {

  forecastContainer.replaceChildren();

  // Se muestran los cuatro días posteriores al actual.
  daily.time.slice(1, 5).forEach((date, index) => {

    const position = index + 1;

    const weather = weatherFor(daily.weather_code[position]);

    const max = Math.round(
      daily.temperature_2m_max[position]
    );

    const min = Math.round(
      daily.temperature_2m_min[position]
    );

    // Crear columna de Bootstrap.
    const col = document.createElement("div");

    col.className = "col-6 col-md-3";

    // Crear tarjeta del pronóstico.
    const card = document.createElement("article");

    card.className = "card forecast-card h-100";

    const cardBody = document.createElement("div");

    cardBody.className = "card-body text-center";

    // Día de la semana.
    const day = document.createElement("p");

    day.className = "forecast-day text-capitalize";
    day.textContent = dayName(date, position);

    // Icono meteorológico.
    const icon = document.createElement("div");

    icon.className = "forecast-icon";
    icon.textContent = weather.icon;
    icon.setAttribute("aria-hidden", "true");

    // Temperatura máxima y mínima.
    const temperature = document.createElement("p");

    temperature.className = "forecast-temp";
    temperature.textContent = `${max}° / ${min}°`;

    // Descripción del clima.
    const description = document.createElement("p");

    description.className = "forecast-desc";
    description.textContent = weather.description;

    // Integrar los elementos de la tarjeta.
    cardBody.append(day, icon, temperature, description);

    card.appendChild(cardBody);

    col.appendChild(card);

    forecastContainer.appendChild(col);

  });

}

// ============ ACTUALIZAR EL CLIMA ACTUAL ============
function showCurrentWeather(place, data) {

  const current = data.current;

  const weather = weatherFor(
    current.weather_code,
    current.is_day === 1
  );

  // Nombre de la ciudad y ubicación.
  const locationParts = [
    place.name,
    place.admin1,
    place.country
  ].filter(Boolean);

  locationName.textContent = locationParts.join(", ");

  // Temperatura actual.
  currentTemp.textContent =
    `${Math.round(current.temperature_2m)}°`;

  // Icono y descripción.
  currentIcon.textContent = weather.icon;

  currentDescription.textContent = weather.description;

  // Información adicional.
  humidity.textContent =
    `${current.relative_humidity_2m}%`;

  wind.textContent =
    `${Math.round(current.wind_speed_10m)} km/h`;

  // Sensación térmica.
  updatedNote.textContent =
    `Sensación térmica: ${Math.round(current.apparent_temperature)}°C`;

}

// ============ CONSULTAR EL CLIMA ============
async function searchWeather(city) {

  const searchedCity = city.trim();

  if (!searchedCity) {

    showStatus("Escribe el nombre de una ciudad.", "error");

    return;

  }

  // Desactivar el botón durante la búsqueda.
  searchButton.disabled = true;

  searchButton.textContent = "Buscando...";

  showStatus(
    "Buscando la ciudad y consultando el clima...",
    "loading"
  );

  try {

    // ============ FASE 1: GEOCODIFICACIÓN ============

    // Buscar las coordenadas de la ciudad mediante Open-Meteo.
    const geoUrl =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchedCity)}&count=1&language=es&format=json`;

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {

      throw new Error(
        "No fue posible consultar la ubicación. Intenta nuevamente."
      );

    }

    const geoData = await geoResponse.json();

    // Verificar que exista la ciudad.
    if (!geoData.results || geoData.results.length === 0) {

      throw new Error(
        "No encontramos esa ciudad. Revisa el nombre e inténtalo de nuevo."
      );

    }

    // Obtener información de la ubicación.
    const place = geoData.results[0];

    // ============ FASE 2: CONSULTAR LA API DEL CLIMA ============

    // Configurar los parámetros de la solicitud.
    const params = new URLSearchParams({

      latitude: place.latitude,

      longitude: place.longitude,

      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",

      daily:
        "weather_code,temperature_2m_max,temperature_2m_min",

      timezone: "auto",

      forecast_days: "5"

    });

    // Consultar el pronóstico meteorológico.
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?${params}`;

    const response = await fetch(weatherUrl);

    if (!response.ok) {

      throw new Error(
        "No fue posible obtener el pronóstico meteorológico."
      );

    }

    const data = await response.json();

    // Verificar que la API haya proporcionado la información necesaria.
    if (
      !data.current ||
      !data.daily ||
      !Array.isArray(data.daily.time) ||
      data.daily.time.length < 5
    ) {

      throw new Error(
        "La información meteorológica recibida está incompleta."
      );

    }

    // ============ FASE 3: ACTUALIZAR LA INTERFAZ ============

    // Mostrar el clima actual.
    showCurrentWeather(place, data);

    // Mostrar los próximos cuatro días.
    showForecast(data.daily);

    // Confirmar que la consulta terminó correctamente.
    showStatus(
      "Clima actualizado correctamente.",
      "success"
    );

  } catch (error) {

    // Mostrar el error sin borrar los últimos datos válidos.
    console.error("Error al consultar el clima:", error);

    showStatus(
      error.message || "Ocurrió un error. Intenta nuevamente.",
      "error"
    );

  } finally {

    // Reactivar el botón después de la consulta.
    searchButton.disabled = false;

    searchButton.textContent = "Buscar";

  }

}

// ============ EVENTO DEL FORMULARIO ============
form.addEventListener("submit", (event) => {

  event.preventDefault();

  searchWeather(cityInput.value);

});

// ============ CONSULTA INICIAL ============
// El script está al final del body, por lo que los elementos ya existen.
searchWeather(cityInput.value);
