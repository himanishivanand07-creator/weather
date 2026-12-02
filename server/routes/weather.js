import { Router } from "express";

const router = Router();
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function fetchOpenMeteo(url, label) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    const error = new Error(`${label} service could not be reached. Check your internet connection and try again.`);
    error.status = 502;
    throw error;
  }
  if (!response.ok) {
    const error = new Error(`${label} service returned status ${response.status}.`);
    error.status = 502;
    throw error;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    const error = new Error(`${label} service returned an invalid response.`);
    error.status = 502;
    throw error;
  }
  if (data.error) {
    const error = new Error(data.reason || `${label} service could not complete the request.`);
    error.status = 502;
    throw error;
  }
  return data;
}

router.get("/locations", async (req, res, next) => {
  const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
  if (city.length < 2) {
    return res.status(400).json({ error: "Enter a city name with at least 2 characters." });
  }

  try {
    const url = new URL(GEOCODING_URL);
    url.search = new URLSearchParams({
      name: city,
      count: "5",
      language: "en",
      format: "json"
    }).toString();
    const data = await fetchOpenMeteo(url, "Geocoding");
    res.json({ locations: data.results || [] });
  } catch (error) {
    next(error);
  }
});

router.get("/weather", async (req, res, next) => {
  if (typeof req.query.latitude !== "string" || typeof req.query.longitude !== "string") {
    return res.status(400).json({ error: "Provide valid latitude and longitude coordinates." });
  }
  const latitude = Number(req.query.latitude);
  const longitude = Number(req.query.longitude);

  if (
    req.query.latitude.trim() === "" ||
    req.query.longitude.trim() === "" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({ error: "Provide valid latitude and longitude coordinates." });
  }

  try {
    const url = new URL(FORECAST_URL);
    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "is_day",
        "precipitation",
        "weather_code",
        "wind_speed_10m"
      ].join(","),
      hourly: "temperature_2m,precipitation_probability,weather_code",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
      timezone: "auto",
      forecast_days: "7"
    }).toString();
    const data = await fetchOpenMeteo(url, "Weather");
    res.json(data);
  } catch (error) {
    next(error);
  }
});

export default router;
