import { conditionIcon, round1, shortHour } from '../../utils/helpers.js';
import './Hourly.css';

function HourlyItem({ h, index, unitLabel }) {
  const rawTime = h?.time ?? h?.dt ?? h?.datetime ?? null;
  const temp    = h?.temp ?? h?.temperature ?? null;
  const desc    =
    h?.condition?.description    ??
    h?.condition?.main           ??
    h?.condition                 ??
    h?.description               ??
    h?.weather?.[0]?.description ??
    '';

  const rainRaw = h?.rain_probability ?? h?.pop ?? h?.precipitation_probability ?? null;
  const rainPct = rainRaw != null
    ? Math.round(rainRaw <= 1 ? rainRaw * 100 : rainRaw)
    : null;

  const nowHour = new Date().getHours();
  let isNow     = false;
  let timeLabel = rawTime ? shortHour(rawTime) : `+${index}h`;

  if (rawTime) {
    try {
      isNow = new Date(rawTime).getHours() === nowHour && index < 3;
      if (isNow) timeLabel = 'Now';
    } catch { /* ignore */ }
  } else if (index === 0) {
    isNow     = true;
    timeLabel = 'Now';
  }

  return (
    <div className={`hourly-item${isNow ? ' now' : ''}`}>
      <div className="hi-time">{timeLabel}</div>
      <span className="hi-icon" aria-hidden="true">{conditionIcon(desc)}</span>
      <div className="hi-temp">{round1(temp)}{unitLabel}</div>
      {rainPct != null && <div className="hi-rain">💧{rainPct}%</div>}
    </div>
  );
}

export default function Hourly({ hourly, units }) {
  const unitLabel = units === 'imperial' ? '°F' : '°C';
  if (!hourly?.length) return null;

  return (
    <section className="section" aria-label="Hourly forecast">
      <h2 className="section-heading">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        Hourly Forecast
      </h2>
      <div className="hourly-scroll-wrap">
        <div className="hourly-grid">
          {hourly.slice(0, 24).map((h, i) => (
            <HourlyItem
              key={h?.time ?? h?.dt ?? h?.datetime ?? i}
              h={h}
              index={i}
              unitLabel={unitLabel}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
