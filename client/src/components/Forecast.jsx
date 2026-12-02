import WeatherIcon, { describeWeather } from "./WeatherIcon.jsx";

export function HourlyForecast({ weather, unit, formatTemp, formatHour }) {
  const currentHour = new Date(weather.current.time).getTime();
  const nextHours = weather.hourly.time
    .map((time, index) => ({ time, index }))
    .filter(({ time }) => new Date(time).getTime() >= currentHour)
    .slice(0, 8);

  return (
    <div className="hourly-list">
      {nextHours.map(({ time, index }) => (
        <div className="hour-item" key={time}>
          <span className="hour-label">{formatHour(time)}</span>
          <WeatherIcon code={weather.hourly.weather_code[index]} size={27} />
          <strong>{formatTemp(weather.hourly.temperature_2m[index])}</strong>
          <span className="hour-rain">{weather.hourly.precipitation_probability[index] ?? 0}% rain</span>
        </div>
      ))}
      {nextHours.length === 0 && <p className="empty-note">Hourly forecast is unavailable.</p>}
      <span className="sr-only">Displayed temperatures are in {unit}.</span>
    </div>
  );
}

export function WeeklyForecast({ weather, formatTemp, formatWeekday }) {
  return (
    <div className="weekly-list">
      {weather.daily.time.map((date, index) => (
        <div className="week-item" key={date}>
          <span className="week-day">{index === 0 ? "Today" : formatWeekday(date)}</span>
          <div className="week-condition">
            <WeatherIcon code={weather.daily.weather_code[index]} size={25} />
            <span>{describeWeather(weather.daily.weather_code[index])}</span>
          </div>
          <span className="week-high">{formatTemp(weather.daily.temperature_2m_max[index])}</span>
          <span className="week-low">{formatTemp(weather.daily.temperature_2m_min[index])}</span>
        </div>
      ))}
    </div>
  );
}
