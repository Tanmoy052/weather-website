import { useState, useMemo, useRef, useEffect } from "react";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { Input } from "../ui/Input";
import { useWeather } from "../../context/WeatherContext";
import { debounce } from "../../utils/helpers";

export function SearchCity() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchRef = useRef(null);
  const cache = useRef(new Map());
  const lastRequestId = useRef(0);
  const lastQueryRef = useRef("");

  const {
    searchCities,
    fetchWeatherByCity,
    fetchWeatherByCoords,
    getCurrentLocation,
  } = useWeather();

  // Smart Cache: Reuse prefix-based results + LRU logic
  const getCachedResults = (searchQuery) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return null;

    for (let [key, value] of cache.current.entries()) {
      if (
        q.startsWith(key.toLowerCase()) &&
        Array.isArray(value) &&
        value.length > 0
      ) {
        return value.filter(
          (city) =>
            city.name.toLowerCase().includes(q) ||
            city.formatted?.toLowerCase().includes(q),
        );
      }
    }
    return null;
  };

  const debouncedSearch = useMemo(
    () =>
      debounce(async (searchQuery) => {
        const q = searchQuery.trim();
        if (q.length >= 3) {
          // Prevent Duplicate API Calls
          if (q === lastQueryRef.current) return;
          lastQueryRef.current = q;

          const cached = getCachedResults(q);
          if (cached && cached.length > 0) {
            setSuggestions(cached);
            return;
          }

          const requestId = ++lastRequestId.current;
          setIsSearching(true);
          try {
            const cities = await searchCities(q);

            if (requestId !== lastRequestId.current) return;

            const sorted = cities.sort((a, b) => {
              const lowQ = q.toLowerCase();
              const aName = a.name.toLowerCase();
              const bName = b.name.toLowerCase();

              if (aName.startsWith(lowQ) && !bName.startsWith(lowQ)) return -1;
              if (bName.startsWith(lowQ) && !aName.startsWith(lowQ)) return 1;
              return 0;
            });

            // LRU Cache: implement size limit
            if (cache.current.size > 50) {
              const firstKey = cache.current.keys().next().value;
              cache.current.delete(firstKey);
            }
            cache.current.set(q, sorted);

            setSuggestions(sorted);
          } catch (error) {
            console.error("Search error:", error);
          } finally {
            if (requestId === lastRequestId.current) {
              setIsSearching(false);
            }
          }
        } else {
          setSuggestions([]);
          lastQueryRef.current = "";
        }
      }, 300),
    [searchCities],
  );

  useEffect(() => {
    debouncedSearch(query);
    setActiveIndex(-1);
    return () => debouncedSearch.cancel?.();
  }, [query, debouncedSearch]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectCity = async (city) => {
    const name =
      city.formatted ||
      `${city.name}${city.country ? ", " + city.country : ""}`;
    setQuery(name);
    lastQueryRef.current = name; // Update lastQuery to prevent re-triggering search
    setShowSuggestions(false);
    setSuggestions([]);
    setActiveIndex(-1);
    await fetchWeatherByCoords(city.lat, city.lon);
  };

  const handleUseMyLocation = async () => {
    try {
      const location = await getCurrentLocation();
      await fetchWeatherByCoords(location.lat, location.lon);
    } catch (error) {
      console.error("Location error:", error);
    }
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev,
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > -1 ? prev - 1 : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex === -1) {
        if (query.trim()) {
          fetchWeatherByCity(query.trim());
          setShowSuggestions(false);
        }
      } else if (suggestions[activeIndex]) {
        handleSelectCity(suggestions[activeIndex]);
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      fetchWeatherByCity(q);
      setShowSuggestions(false);
    }
  };

  const highlightMatch = (text, highlight) => {
    if (!highlight?.trim()) return text;
    const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "gi"));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span key={i} className="text-primary-400 font-bold">
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </span>
    );
  };

  return (
    <div ref={searchRef} className="relative">
      <form onSubmit={handleSearch} className="relative">
        <Input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search city, town, or village..."
          leftIcon={Search}
          rightIcon={
            query
              ? () => (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSuggestions([]);
                      setActiveIndex(-1);
                      lastQueryRef.current = "";
                    }}
                    className="hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )
              : isSearching
                ? Loader2
                : null
          }
          className="pr-12"
        />

        {isSearching && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
          </div>
        )}
      </form>

      {showSuggestions && (suggestions.length > 0 || query.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 glass-card overflow-hidden z-50 shadow-2xl border border-white/10">
          {query.length > 0 && (
            <button
              onClick={handleUseMyLocation}
              className={`w-full px-4 py-3 text-left transition-all flex items-center gap-3 group ${
                activeIndex === -1
                  ? "bg-primary-500/10"
                  : "hover:bg-primary-500/10"
              }`}
            >
              <div className="p-2 rounded-full bg-slate-800 group-hover:bg-primary-500/20 transition-colors">
                <MapPin className="w-4 h-4 text-primary-400" />
              </div>
              <span className="text-sm font-medium text-slate-200 group-hover:text-white">
                Use my current location
              </span>
            </button>
          )}

          <div className="max-h-[300px] overflow-y-auto">
            {suggestions.map((city, index) => (
              <button
                key={`${city.lat}-${city.lon}-${city.name}`}
                onClick={() => handleSelectCity(city)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`w-full px-4 py-3 text-left transition-all flex items-center gap-3 group border-b border-white/5 last:border-0 ${
                  activeIndex === index ? "bg-white/10" : "hover:bg-white/5"
                }`}
              >
                <div
                  className={`p-2 rounded-full transition-colors ${
                    activeIndex === index
                      ? "bg-primary-500/20"
                      : "bg-slate-800 group-hover:bg-primary-500/20"
                  }`}
                >
                  <MapPin
                    className={`w-4 h-4 transition-colors ${
                      activeIndex === index
                        ? "text-primary-400"
                        : "text-slate-400 group-hover:text-primary-400"
                    }`}
                  />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p
                    className={`text-sm font-medium truncate transition-colors ${
                      activeIndex === index
                        ? "text-primary-300"
                        : "text-white group-hover:text-primary-300"
                    }`}
                  >
                    {highlightMatch(city.name, query)}
                  </p>
                  <p
                    className={`text-[11px] truncate transition-colors ${
                      activeIndex === index
                        ? "text-slate-300"
                        : "text-slate-500 group-hover:text-slate-400"
                    }`}
                  >
                    {city.formatted ||
                      `${city.state ? city.state + ", " : ""}${city.country}`}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {suggestions.length === 0 &&
            query.trim().length >= 3 &&
            !isSearching && (
              <div className="px-4 py-8 text-center bg-white/[0.02]">
                <div className="mb-2 flex justify-center">
                  <Search className="w-6 h-6 text-slate-700" />
                </div>
                <p className="text-sm text-slate-400 font-medium">
                  No results found
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Try a different city, town, or village
                </p>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
