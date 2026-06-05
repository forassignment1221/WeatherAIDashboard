import './Footer.css';

export default function Footer({ lastUpdated }) {
  return (
    <footer className="footer">
      <p>
        Powered by{' '}
        <a href="https://weather-ai.co" target="_blank" rel="noopener noreferrer">
          WeatherAI API
        </a>{' '}
        · AI summaries by Gemini
      </p>
      {lastUpdated && (
        <p className="last-updated">Last updated: {lastUpdated}</p>
      )}
    </footer>
  );
}
