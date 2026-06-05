import './AiSummary.css';

export default function AiSummary({ text }) {
  if (!text) return null;

  return (
    <section className="ai-section" aria-label="AI weather summary">
      <div className="ai-card">
        <div className="ai-card-header">
          <span className="ai-badge">✨ AI Summary</span>
          <span className="ai-tag">Gemini</span>
        </div>
        <p className="ai-body">{text}</p>
      </div>
    </section>
  );
}
