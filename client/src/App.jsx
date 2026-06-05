import { useState, useEffect, useCallback, useRef } from 'react';

import { normalise }    from './utils/normalise.js';
import Setup            from './components/Setup/Setup.jsx';
import Header           from './components/Header/Header.jsx';
import Current          from './components/Current/Current.jsx';
import AiSummary        from './components/AiSummary/AiSummary.jsx';
import Forecast         from './components/Forecast/Forecast.jsx';
import Hourly           from './components/Hourly/Hourly.jsx';
import LoadingView      from './components/StateViews/LoadingView.jsx';
import ErrorView        from './components/StateViews/ErrorView.jsx';
import Footer           from './components/Footer/Footer.jsx';

// ── API helper ────────────────────────────────────────────────────────────────
// Calls go to /api/* which Vite dev server proxies to the Express proxy on :3000.
// In production, Express itself serves the built React files and handles /api/*.

async function apiFetch(endpoint, params, apiKey) {
  const url = new URL(`/api${endpoint}`, window.location.origin);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

  const res = await fetch(url.toString(), {
    headers: { 'x-api-key': apiKey },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err  = new Error(body?.message ?? body?.error ?? res.statusText);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [apiKey,      setApiKey]      = useState(() => localStorage.getItem('wai_api_key') ?? '');
  const [units,       setUnits]       = useState('metric');
  const [location,    setLocation]    = useState({ lat: -1.2921, lon: 36.8219, name: 'Nairobi, Kenya' });
  const [weather,     setWeather]     = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Keep a ref with the latest values so the auto-refresh interval can read
  // them without capturing stale closures.
  const latestRef = useRef({ apiKey, location, units });
  useEffect(() => { latestRef.current = { apiKey, location, units }; });

  // loadWeather is stable (empty deps) — setters from useState are always stable.
  const loadWeather = useCallback(async (key, loc, u) => {
    setLoading(true);
    setError(null);
    try {
      const raw = await apiFetch(
        '/weather',
        { lat: loc.lat, lon: loc.lon, days: 7, units: u, lang: 'en', ai: true },
        key,
      );
      setWeather(normalise(raw));
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Initial load
  useEffect(() => {
    if (apiKey) loadWeather(apiKey, location, units);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-refresh every 10 minutes
  useEffect(() => {
    if (!apiKey) return;
    const id = setInterval(() => {
      const { apiKey: k, location: l, units: u } = latestRef.current;
      loadWeather(k, l, u);
    }, 10 * 60 * 1_000);
    return () => clearInterval(id);
  }, [apiKey, loadWeather]);

  // ── Event handlers ──────────────────────────────────────────────────────────

  function handleConnect(key) {
    localStorage.setItem('wai_api_key', key);
    setApiKey(key);
    loadWeather(key, location, units);
  }

  function handleChangeKey() {
    localStorage.removeItem('wai_api_key');
    setApiKey('');
    setWeather(null);
    setError(null);
  }

  function handleLocationChange(loc) {
    setLocation(loc);
    loadWeather(apiKey, loc, units);
  }

  function handleUnitsChange(u) {
    setUnits(u);
    loadWeather(apiKey, location, u);
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  if (!apiKey) return <Setup onConnect={handleConnect} />;

  return (
    <div className="app">
      <Header
        units={units}
        onLocationChange={handleLocationChange}
        onUnitsChange={handleUnitsChange}
        onRefresh={() => loadWeather(apiKey, location, units)}
        onChangeKey={handleChangeKey}
      />

      <main className="main">
        {loading && <LoadingView />}

        {!loading && error && (
          <ErrorView
            error={error}
            onRetry={() => loadWeather(apiKey, location, units)}
          />
        )}

        {!loading && !error && weather && (
          <div className="dashboard">
            <Current
              weather={weather}
              units={units}
              locationName={location.name}
            />
            {weather.aiText && <AiSummary text={weather.aiText} />}
            <Forecast forecast={weather.forecast} units={units} />
            {weather.hourly.length > 0 && (
              <Hourly hourly={weather.hourly} units={units} />
            )}
          </div>
        )}
      </main>

      <Footer lastUpdated={lastUpdated} />
    </div>
  );
}
