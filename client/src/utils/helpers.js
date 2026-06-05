// ── Number helpers ────────────────────────────────────────────────────────────

/** Round to 1 decimal place, returning '--' for non-numbers. */
export function round1(n) {
  return typeof n === 'number' ? String(Math.round(n * 10) / 10) : '--';
}

// ── Date / time formatters ────────────────────────────────────────────────────

/** "Thursday, June 5, 2026" */
export function formatDate(d = new Date()) {
  return d.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

/** "07:32 AM" from an ISO string, or '--'. */
export function formatTime(isoStr) {
  if (!isoStr) return '--';
  try {
    return new Date(isoStr).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return '--';
  }
}

/** "Today", "Tomorrow", or "Mon" from a date-only string. */
export function shortDay(isoDate) {
  if (!isoDate) return '';
  try {
    const d     = new Date(isoDate + 'T00:00:00');
    const today = new Date();
    const tom   = new Date(today); tom.setDate(tom.getDate() + 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === tom.toDateString())   return 'Tomorrow';
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  } catch {
    return '';
  }
}

/** "12 AM", "3 PM", "Now" from an ISO datetime string. */
export function shortHour(isoStr) {
  if (!isoStr) return '--';
  try {
    const h = new Date(isoStr).getHours();
    if (h === 0)  return '12 AM';
    if (h < 12)   return `${h} AM`;
    if (h === 12) return '12 PM';
    return `${h - 12} PM`;
  } catch {
    return '--';
  }
}

// ── Weather condition emoji ───────────────────────────────────────────────────

const CONDITION_MAP = [
  [/thunder|lightning|storm/i,     '⛈️'],
  [/blizzard|snow|sleet/i,         '❄️'],
  [/fog|mist|haze/i,              '🌫️'],
  [/drizzle|sprinkle/i,           '🌦️'],
  [/heavy.?rain|downpour|pour/i,  '🌧️'],
  [/rain|shower/i,                '🌧️'],
  [/overcast/i,                   '☁️'],
  [/mostly.?cloud/i,              '🌥️'],
  [/partly.?cloud|few.?cloud/i,   '⛅'],
  [/cloud/i,                      '🌤️'],
  [/clear|sunny|fair/i,           '☀️'],
  [/wind/i,                       '💨'],
  [/tornado|cyclone/i,            '🌪️'],
];

/** Map a condition description string to a matching weather emoji. */
export function conditionIcon(text = '') {
  for (const [pattern, icon] of CONDITION_MAP) {
    if (pattern.test(text)) return icon;
  }
  return '🌤️';
}
