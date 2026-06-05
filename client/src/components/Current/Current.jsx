import { round1, formatDate, formatTime, conditionIcon } from '../../utils/helpers.js';
import './Current.css';

function MetricCard({ icon, label, value }) {
  return (
    <div className="metric-card">
      <span className="metric-icon" aria-hidden="true">{icon}</span>
      <span className="metric-label">{label}</span>
      <span className="metric-val">{value}</span>
    </div>
  );
}

export default function Current({ weather, units, locationName }) {
  const { current, condText, windSpeed, loc, sunrise, sunset } = weather;

  const unitLabel = units === 'imperial' ? '°F' : '°C';
  const windUnit  = units === 'imperial' ? 'mph' : 'km/h';
  const visUnit   = units === 'imperial' ? 'mi'  : 'km';

  const temp      = current?.temp ?? current?.temperature ?? null;
  const feelsLike = current?.feels_like ?? current?.feelsLike ?? current?.apparent_temperature ?? null;
  const humidity  = current?.humidity ?? current?.relative_humidity ?? null;
  const pressure  = current?.pressure ?? current?.sea_level_pressure ?? null;
  const vis       = current?.visibility ?? null;
  const visVal    = vis != null ? (vis > 1000 ? round1(vis / 1000) : round1(vis)) : '--';

  const locName = loc?.name ?? locationName;

  return (
    <section className="current-hero" aria-label="Current weather">
      <div className="current-main">
        <div className="current-location-row">
          <span className="loc-name">{locName}</span>
          <span className="loc-datetime">{formatDate()}</span>
        </div>

        <div className="current-temp-display">
          <span className="weather-emoji" aria-hidden="true">
            {conditionIcon(condText)}
          </span>
          <div className="temp-group">
            <span className="temp-big">{round1(temp)}</span>
            <span className="temp-unit">{unitLabel}</span>
          </div>
        </div>

        <p className="current-condition-text">{condText || 'Clear'}</p>
        <p className="feels-like-text">
          {feelsLike != null
            ? `Feels like ${round1(feelsLike)}${unitLabel}`
            : 'Feels like --'}
        </p>
      </div>

      <div className="current-metrics">
        <MetricCard icon="💧" label="Humidity"
          value={humidity != null ? `${Math.round(humidity)}%` : '--%'} />
        <MetricCard icon="💨" label="Wind"
          value={windSpeed != null ? `${round1(windSpeed)} ${windUnit}` : `-- ${windUnit}`} />
        <MetricCard icon="🌡️" label="Pressure"
          value={pressure != null ? `${Math.round(pressure)} hPa` : '-- hPa'} />
        <MetricCard icon="👁️" label="Visibility"
          value={`${visVal} ${visUnit}`} />
        <MetricCard icon="🌅" label="Sunrise"  value={formatTime(sunrise)} />
        <MetricCard icon="🌇" label="Sunset"   value={formatTime(sunset)}  />
      </div>
    </section>
  );
}
