async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}.`);
  }
  return data;
}

export function searchLocations(city) {
  return request(`/api/locations?city=${encodeURIComponent(city)}`);
}

export function getWeather(latitude, longitude) {
  const params = new URLSearchParams({ latitude, longitude });
  return request(`/api/weather?${params}`);
}

export function getPreferences() {
  return request("/api/preferences");
}

export function savePreferences(preferences, exists) {
  return request("/api/preferences", {
    method: exists ? "PUT" : "POST",
    body: JSON.stringify(preferences)
  });
}
