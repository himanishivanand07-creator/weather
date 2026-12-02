import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Droplets,
  Eye,
  Moon,
  RefreshCw,
  Sun,
  Thermometer,
  Wind
} from "lucide-react";
import { HourlyForecast, WeeklyForecast } from "../components/Forecast.jsx";
import SearchBar from "../components/SearchBar.jsx";
import WeatherIcon, { describeWeather } from "../components/WeatherIcon.jsx";
import {
  getPreferences,
  getWeather,
  savePreferences,
  searchLocations
} from "../services/weatherApi.js";

const DEFAULT_CITY = "Bengaluru";

function convertTemperature(value, unit) {
  if (unit === "fahrenheit") return (value * 9) / 5 + 32;
  return value;
}

function formatTemperature(value, unit) {
  if (!Number.isFinite(value)) return "—";
  return `${Math.round(convertTemperature(value, unit))}°`;
}

function formatClock(value) {
  if (!value) return "—";
  const time = value.split("T")[1];
  if (!time) return "—";
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function formatWeekday(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });
}

function formatHour(value) {
  return formatClock(value);
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
}

function DetailCard({ icon: Icon, label, value, note, className = "" }) {
  return (
    <article className={`detail-card ${className}`}>
      <div className="detail-heading">
        <span className="detail-icon"><Icon size={18} /></span>
        <span>{label}</span>
      </div>
      <strong className="detail-value">{value}</strong>
      <span className="detail-note">{note}</span>
    </article>
  );
}

export default function Dashboard() {
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [unit, setUnit] = useState("celsius");
  const [theme, setTheme] = useState(() => localStorage.getItem("weather-theme") || "light");
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [hasPreferences, setHasPreferences] = useState(false);
  const searchSequence = useRef(0);

  const loadWeather = useCallback(async (selectedLocation) => {
    setLoading(true);
    setError("");
    try {
      const forecast = await getWeather(selectedLocation.latitude, selectedLocation.longitude);
      setLocation(selectedLocation);
      setWeather(forecast);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const { preferences } = await getPreferences();
        if (!active) return;
        if (preferences?.unit) setUnit(preferences.unit);
        setHasPreferences(Boolean(preferences));

        const city = preferences?.city || DEFAULT_CITY;
        const { locations: matches } = await searchLocations(city);
        if (!active) return;
        if (matches.length === 0) {
          setError(`We couldn't find ${city}. Search for another city to get started.`);
          setLoading(false);
          return;
        }
        await loadWeather(matches[0]);
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          setLoading(false);
        }
      }
    }
    initialize();
    return () => {
      active = false;
    };
  }, [loadWeather]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("weather-theme", theme);
  }, [theme]);

  async function handleSearch(event) {
    event.preventDefault();
    const city = query.trim();
    if (city.length < 2) {
      setError("Enter at least 2 letters to search for a city.");
      return;
    }

    const currentSequence = ++searchSequence.current;
    setSearching(true);
    setError("");
    setLocations([]);
    try {
      const { locations: matches } = await searchLocations(city);
      if (currentSequence !== searchSequence.current) return;
      if (matches.length === 0) {
        setError(`No cities found for “${city}”. Check the spelling and try again.`);
        return;
      }
      setLocations(matches);
    } catch (requestError) {
      if (currentSequence === searchSequence.current) setError(requestError.message);
    } finally {
      if (currentSequence === searchSequence.current) setSearching(false);
    }
  }

  async function persistPreferences(preferences) {
    try {
      await savePreferences(preferences, hasPreferences);
      setHasPreferences(true);
    } catch (requestError) {
      setError(`Your display changed, but preferences could not be saved: ${requestError.message}`);
    }
  }

  async function chooseLocation(selectedLocation) {
    setLocations([]);
    setQuery(selectedLocation.name);
    setError("");
    await loadWeather(selectedLocation);
    await persistPreferences({ city: selectedLocation.name, unit });
  }

  function toggleUnit() {
    const nextUnit = unit === "celsius" ? "fahrenheit" : "celsius";
    setUnit(nextUnit);
    persistPreferences({ city: location?.name || DEFAULT_CITY, unit: nextUnit });
  }

  function refreshWeather() {
    if (location) loadWeather(location);
  }

  const current = weather?.current;
  const today = weather?.daily;
  const condition = current ? describeWeather(current.weather_code) : "";

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Weatherly home">
          <span className="brand-mark"><Sun size={21} /></span>
          <span>weatherly<span className="brand-dot">.</span></span>
        </a>
        <div className="topbar-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button type="button" className="unit-toggle" onClick={toggleUnit} aria-label="Change temperature unit">
            <span className={unit === "celsius" ? "unit-active" : ""}>°C</span>
            <span className="unit-divider">/</span>
            <span className={unit === "fahrenheit" ? "unit-active" : ""}>°F</span>
          </button>
        </div>
      </header>

      <section className="welcome-row">
        <div>
          <p className="eyebrow">YOUR WEATHER, AT A GLANCE</p>
          <h1>Weather dashboard</h1>
          <p className="welcome-subtitle">A little forecast goes a long way.</p>
        </div>
        <SearchBar
          value={query}
          onChange={(value) => {
            setQuery(value);
            setLocations([]);
          }}
          onSubmit={handleSearch}
          locations={locations}
          onSelect={chooseLocation}
          searching={searching}
        />
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button>
        </div>
      )}

      {loading && !weather ? (
        <section className="loading-panel" aria-live="polite">
          <span className="loading-orbit"><Sun size={28} /></span>
          <strong>Finding your forecast</strong>
          <span>Connecting to live weather data…</span>
        </section>
      ) : weather && current ? (
        <>
          <section className="hero-card">
            <div className="hero-topline">
              <div className="location-label">
                <span className="location-pin"><Sun size={14} /></span>
                <div>
                  <h2>{location?.name}</h2>
                  <p>{[location?.admin1, location?.country].filter(Boolean).join(", ")}</p>
                </div>
              </div>
              <div className="hero-date">
                <span>{formatDate(current.time)}</span>
                <button type="button" className="refresh-button" onClick={refreshWeather} disabled={loading}>
                  <RefreshCw size={15} className={loading ? "spin" : ""} />
                  {loading ? "Updating" : "Refresh"}
                </button>
              </div>
            </div>

            <div className="hero-weather">
              <div className="temperature-block">
                <span className="main-temperature">{formatTemperature(current.temperature_2m, unit)}</span>
                <div className="condition-label">
                  <strong>{condition}</strong>
                  <span>Feels like {formatTemperature(current.apparent_temperature, unit)}</span>
                </div>
              </div>
              <div className="hero-weather-icon" aria-label={condition}>
                <WeatherIcon code={current.weather_code} size={112} />
              </div>
              <div className="high-low">
                <span><ArrowUp size={15} /> {formatTemperature(today?.temperature_2m_max?.[0], unit)}</span>
                <span><ArrowDown size={15} /> {formatTemperature(today?.temperature_2m_min?.[0], unit)}</span>
              </div>
            </div>
            <div className="hero-footer">
              <span><span className="live-dot" /> Live conditions</span>
              <span>{current.is_day ? "Daytime" : "Nighttime"} in {location?.name}</span>
            </div>
          </section>

          <section className="details-grid" aria-label="Weather details">
            <DetailCard
              icon={Droplets}
              label="Humidity"
              value={`${current.relative_humidity_2m}%`}
              note="Relative humidity"
              className="humidity-card"
            />
            <DetailCard
              icon={Wind}
              label="Wind speed"
              value={`${Math.round(current.wind_speed_10m)} km/h`}
              note="Near the surface"
              className="wind-card"
            />
            <DetailCard
              icon={Thermometer}
              label="Precipitation"
              value={`${current.precipitation} mm`}
              note="Current amount"
              className="precip-card"
            />
            <DetailCard
              icon={Eye}
              label="UV index"
              value={today?.uv_index_max?.[0] ?? "—"}
              note="Today's maximum"
              className="uv-card"
            />
          </section>

          <section className="content-grid">
            <article className="panel hourly-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">THE NEXT HOURS</p>
                  <h2>Hourly forecast</h2>
                </div>
                <span className="heading-icon"><Sun size={18} /></span>
              </div>
              <HourlyForecast
                weather={weather}
                unit={unit}
                formatTemp={(value) => formatTemperature(value, unit)}
                formatHour={formatHour}
              />
            </article>

            <article className="panel weekly-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">PLAN YOUR WEEK</p>
                  <h2>7-day forecast</h2>
                </div>
                <span className="heading-icon"><Sun size={18} /></span>
              </div>
              <WeeklyForecast
                weather={weather}
                formatTemp={(value) => formatTemperature(value, unit)}
                formatWeekday={formatWeekday}
              />
            </article>
          </section>

          <section className="panel sun-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">DAYLIGHT</p>
                <h2>Sunrise &amp; sunset</h2>
              </div>
              <span className="heading-icon"><Sun size={18} /></span>
            </div>
            <div className="sun-times">
              <div className="sun-time">
                <span className="sun-time-icon sunrise-icon"><Sun size={20} /></span>
                <div><small>Sunrise</small><strong>{formatClock(today?.sunrise?.[0])}</strong></div>
              </div>
              <div className="sun-path" aria-hidden="true"><span /></div>
              <div className="sun-time sunset-time">
                <span className="sun-time-icon sunset-icon"><Moon size={19} /></span>
                <div><small>Sunset</small><strong>{formatClock(today?.sunset?.[0])}</strong></div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="loading-panel">
          <strong>Weather is not available yet</strong>
          <span>Search for a city to see its live forecast.</span>
        </section>
      )}

      <footer className="footer">
        <span>Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></span>
        <span>Made for clearer days <span aria-hidden="true">✦</span></span>
      </footer>
    </main>
  );
}
