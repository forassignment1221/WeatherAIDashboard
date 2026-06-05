import './ErrorView.css';

const STATUS_MESSAGES = {
  401: { title: 'Invalid API Key',      msg: 'Your API key was rejected. Please verify it and try again.' },
  403: { title: 'Access Denied',        msg: 'Your plan does not include this feature.' },
  429: { title: 'Rate Limit Reached',   msg: 'Monthly quota exceeded. Upgrade your plan or wait for the reset date.' },
  400: { title: 'Bad Request',          msg: 'Invalid parameters — please check the coordinates and try again.' },
  500: { title: 'Server Error',         msg: 'WeatherAI server encountered an error. Please retry in a moment.' },
  503: { title: 'Service Unavailable',  msg: 'WeatherAI is temporarily unavailable. Please try again shortly.' },
};

export default function ErrorView({ error, onRetry }) {
  const { title, msg } = STATUS_MESSAGES[error?.status] ?? {
    title: 'Request Failed',
    msg:   error?.message ?? 'Unable to fetch weather data. Please check your API key and try again.',
  };

  return (
    <div className="state-view error-view" role="alert">
      <span className="state-icon" aria-hidden="true">⚠️</span>
      <h2 className="error-title">{title}</h2>
      <p  className="error-msg">{msg}</p>
      <button className="btn btn-primary" onClick={onRetry}>Retry</button>
    </div>
  );
}
