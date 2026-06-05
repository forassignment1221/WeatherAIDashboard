import './Setup.css';

export default function Setup({ onConnect }) {
  function handleSubmit(e) {
    e.preventDefault();
    const key = e.currentTarget.elements['api-key'].value.trim();
    if (!key) return;
    onConnect(key);
  }

  return (
    <div className="overlay">
      <div className="setup-card">
        <span className="setup-logo">🌤️</span>
        <h1>WeatherAI Dashboard</h1>
        <p className="setup-subtitle">
          Real-time weather data with AI-powered summaries.<br />
          Enter your API key to get started.
        </p>

        <form className="setup-form" onSubmit={handleSubmit}>
          <label htmlFor="api-key">API Key</label>
          <input
            id="api-key"
            name="api-key"
            type="password"
            className="input"
            placeholder="wai_your_key_here"
            autoComplete="off"
            spellCheck="false"
          />
          <button type="submit" className="btn btn-primary btn-full">
            Connect →
          </button>
        </form>

        <p className="setup-hint">
          Don't have a key?{' '}
          <a href="https://weather-ai.co" target="_blank" rel="noopener noreferrer">
            Get a free key →
          </a>
        </p>
        <p className="setup-security">
          🔒 Your key is stored only in your browser's localStorage
        </p>
      </div>
    </div>
  );
}
