/**
 * Normalise a raw WeatherAI API JSON response into a consistent shape.
 * Handles the field-name variations across plans and endpoint aliases.
 *
 * @param  {Object} data  Raw response from /v1/weather
 * @returns {{
 *   current:   Object,
 *   condText:  string,
 *   windSpeed: number|null,
 *   forecast:  Array,
 *   hourly:    Array,
 *   aiText:    string|null,
 *   loc:       Object,
 *   sunrise:   string|null,
 *   sunset:    string|null,
 * }}
 */
export function normalise(data) {
  const current  = data?.current ?? data?.currently ?? data?.today ?? {};
  const forecast = data?.forecast ?? data?.daily    ?? data?.days  ?? [];
  const hourly   = data?.hourly   ?? data?.hours    ?? [];

  const aiText =
    data?.ai_summary     ??
    data?.summary        ??
    data?.gemini_summary ??
    data?.ai?.summary    ??
    null;

  const loc = data?.location ?? data?.geo ?? {};

  const condText =
    current?.condition?.main           ??
    current?.condition?.description    ??
    current?.condition                 ??
    current?.weather?.[0]?.description ??
    current?.description               ??
    '';

  const windSpeed =
    current?.wind_speed  ??
    current?.windspeed   ??
    current?.wind?.speed ??
    null;

  const fcast = Array.isArray(forecast) ? forecast : [];

  // Sunrise / sunset — may live on current or first forecast day
  const sunrise =
    current?.sunrise ??
    (fcast[0]?.sunrise ?? null);
  const sunset =
    current?.sunset ??
    (fcast[0]?.sunset ?? null);

  return {
    current,
    condText,
    windSpeed,
    forecast: fcast,
    hourly:   Array.isArray(hourly) ? hourly : [],
    aiText,
    loc,
    sunrise,
    sunset,
  };
}
