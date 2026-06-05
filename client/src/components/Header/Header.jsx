import { useState } from 'react';
import './Header.css';

const CITIES = [
  { value: '-1.2921,36.8219',   label: 'Nairobi, Kenya' },
  { value: '51.5074,-0.1278',   label: 'London, UK' },
  { value: '40.7128,-74.0060',  label: 'New York, USA' },
  { value: '48.8566,2.3522',    label: 'Paris, France' },
  { value: '35.6762,139.6503',  label: 'Tokyo, Japan' },
  { value: '-33.8688,151.2093', label: 'Sydney, Australia' },
  { value: '19.0760,72.8777',   label: 'Mumbai, India' },
  { value: '55.7558,37.6173',   label: 'Moscow, Russia' },
  { value: '-23.5505,-46.6333', label: 'São Paulo, Brazil' },
  { value: '1.3521,103.8198',   label: 'Singapore' },
  { value: '-4.0435,39.6682',   label: 'Mombasa, Kenya' },
  { value: '-0.3031,36.0800',   label: 'Nakuru, Kenya' },
];

export default function Header({ units, onLocationChange, onUnitsChange, onRefresh, onChangeKey }) {
  const [showCustom, setShowCustom] = useState(false);
  const [customLat,  setCustomLat]  = useState('');
  const [customLon,  setCustomLon]  = useState('');

  function handleCityChange(e) {
    const val = e.target.value;
    if (val === 'custom') {
      setShowCustom(true);
      return;
    }
    setShowCustom(false);
    const [lat, lon] = val.split(',');
    const name = CITIES.find(c => c.value === val)?.label ?? val;
    onLocationChange({ lat: parseFloat(lat), lon: parseFloat(lon), name });
  }

  function handleCustomGo() {
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (isNaN(lat) || isNaN(lon))       { alert('Please enter valid latitude and longitude values.'); return; }
    if (lat < -90  || lat > 90)          { alert('Latitude must be between -90 and 90.');    return; }
    if (lon < -180 || lon > 180)         { alert('Longitude must be between -180 and 180.'); return; }
    onLocationChange({ lat, lon, name: `${lat.toFixed(4)}, ${lon.toFixed(4)}` });
  }

  return (
    <header className="header">
      <a className="brand" href="#">
        <span className="brand-icon">🌤️</span>
        <span className="brand-name">WeatherAI</span>
      </a>

      <div className="header-controls">
        <select className="select" defaultValue="-1.2921,36.8219" onChange={handleCityChange}>
          {CITIES.map(c => (
            <option key={c.value} value={c.value}>📍 {c.label}</option>
          ))}
          <option value="custom">✏️ Custom Coordinates…</option>
        </select>

        {showCustom && (
          <div className="custom-coords">
            <input
              type="number" className="input input-sm" placeholder="Lat"
              step="0.001" min="-90"  max="90"
              value={customLat} onChange={e => setCustomLat(e.target.value)}
            />
            <input
              type="number" className="input input-sm" placeholder="Lon"
              step="0.001" min="-180" max="180"
              value={customLon} onChange={e => setCustomLon(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCustomGo()}
            />
            <button className="btn btn-sm" onClick={handleCustomGo}>Go</button>
          </div>
        )}
      </div>

      <div className="header-actions">
        <div className="unit-toggle">
          <button
            className={`unit-btn${units === 'metric'   ? ' active' : ''}`}
            onClick={() => onUnitsChange('metric')}
          >°C</button>
          <button
            className={`unit-btn${units === 'imperial' ? ' active' : ''}`}
            onClick={() => onUnitsChange('imperial')}
          >°F</button>
        </div>

        <button className="btn btn-icon" title="Refresh data" onClick={onRefresh}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
            <path d="M21 3v5h-5"/>
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
            <path d="M3 21v-5h5"/>
          </svg>
        </button>

        <button className="btn btn-icon" title="Change API key" onClick={onChangeKey}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <circle cx="8" cy="15" r="3"/>
            <path d="M11 15h10"/>
            <path d="M19 12v6"/>
            <path d="M16 12v6"/>
          </svg>
        </button>
      </div>
    </header>
  );
}
