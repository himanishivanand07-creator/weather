import { MapPin, Search } from "lucide-react";

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  locations,
  onSelect,
  searching
}) {
  return (
    <div className="search-wrap">
      <form className="search-bar" onSubmit={onSubmit} role="search">
        <Search size={19} aria-hidden="true" />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search any city..."
          aria-label="Search for a city"
          autoComplete="off"
        />
        <button className="search-button" type="submit" disabled={searching}>
          {searching ? "Searching..." : "Search"}
        </button>
      </form>
      {locations.length > 0 && (
        <ul className="search-results">
          {locations.map((location) => (
            <li key={`${location.id}-${location.latitude}`}>
              <button type="button" onClick={() => onSelect(location)}>
                <MapPin size={17} />
                <span>
                  <strong>{location.name}</strong>
                  <small>
                    {[location.admin1, location.country].filter(Boolean).join(", ")}
                  </small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
