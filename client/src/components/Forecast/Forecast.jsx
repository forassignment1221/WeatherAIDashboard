import { conditionIcon, round1, shortDay } from '../../utils/helpers.js';
import './Forecast.css';

function ForecastCard({ day, unitLabel }) {
  const rawDate = day?.date ?? day?.dt_txt ?? day?.datetime ?? null;
  const high    = day?.temp_max ?? day?.max_temp ?? day?.high ?? day?.temp?.max ?? null;
  const low     = day?.temp_min ?? day?.min_temp ?? day?.low  ?? day?.temp?.min ?? null;
  const desc    =
    day?.condition?.description    ??
    day?.condition?.main           ??
    day?.condition                 ??
    day?.description               ??
    day?.weather?.[0]?.description ??
    '';

  const rainRaw = day?.rain_probability ?? day?.pop ?? day?.precipitation_probability ?? null;
  const rainPct = rainRaw != null
    ? Math.round(rainRaw <= 1 ? rainRaw * 100 : rainRaw)
    : null;

  const dayLabel = shortDay(rawDate) || 'Today';
  const isToday  = rawDate
    ? new Date(rawDate + 'T00:00:00').toDateString() === new Date().toDateString()
    : false;

  return (
    <div className={`forecast-card${isToday ? ' today' : ''}`}>
      <div className="fc-day">{dayLabel}</div>
      <span className="fc-icon" aria-hidden="true">{conditionIcon(desc)}</span>
      <div className="fc-temps">
        <span className="fc-high">{round1(high)}{unitLabel}</span>
        <span className="fc-low">{round1(low)}{unitLabel}</span>
      </div>
      <div className="fc-desc">{desc}</div>
      {rainPct != null && <div className="fc-rain">💧 {rainPct}%</div>}
    </div>
  );
}

export default function Forecast({ forecast, units }) {
  const unitLabel = units === 'imperial' ? '°F' : '°C';

  return (
    <section className="section" aria-label="7-day forecast">
      <h2 className="section-heading">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2"/>
          <line x1="16" y1="2"  x2="16" y2="6"/>
          <line x1="8"  y1="2"  x2="8"  y2="6"/>
          <line x1="3"  y1="10" x2="21" y2="10"/>
        </svg>
        7-Day Forecast
      </h2>
      <div className="forecast-scroll-wrap">
        <div className="forecast-grid">
          {forecast.length === 0
            ? <p className="no-data">No forecast data available.</p>
            : forecast.slice(0, 7).map((day, i) => (
                <ForecastCard key={day?.date ?? day?.datetime ?? i} day={day} unitLabel={unitLabel} />
              ))
          }
        </div>
      </div>
    </section>
  );
}
