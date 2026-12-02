import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun
} from "lucide-react";

export function describeWeather(code) {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather conditions";
}

export default function WeatherIcon({ code, size = 40, className = "" }) {
  let Icon = CloudSun;
  if (code === 0) Icon = Sun;
  else if (code === 1 || code === 2) Icon = CloudSun;
  else if (code === 3) Icon = Cloud;
  else if ([45, 48].includes(code)) Icon = CloudFog;
  else if ([51, 53, 55, 56, 57].includes(code)) Icon = CloudDrizzle;
  else if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) Icon = CloudRain;
  else if ([71, 73, 75, 77, 85, 86].includes(code)) Icon = CloudSnow;
  else if ([95, 96, 99].includes(code)) Icon = CloudLightning;

  return <Icon size={size} strokeWidth={1.7} className={className} aria-hidden="true" />;
}
