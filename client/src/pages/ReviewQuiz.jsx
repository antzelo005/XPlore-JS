import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchReviewQuiz, submitReviewQuiz } from '../api';
import { getToken } from '../auth';

export default function ReviewQuiz() {
  const navigate = useNavigate();
  const token = getToken();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [error, setError] = useState('');
  const [adaptiveFocus, setAdaptiveFocus] = useState([]);
  const [visibleHints, setVisibleHints] = useState({});
  const [startedAt, setStartedAt] = useState(Date.now());

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    async function load() {
      try {
        const data = await fetchReviewQuiz(token);
        setQuestions(data.questions);
        setAdaptiveFocus(data.adaptiveFocus || []);
        setAnswers(Array(data.questions.length).fill(null));
        setStartedAt(Date.now());
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [token, navigate]);

  function selectOption(index, optionIndex) {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = optionIndex;
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    try {
      const durationSeconds = Math.max(Math.round((Date.now() - startedAt) / 1000), 0);
      const submission = await submitReviewQuiz(answers, questions.map((question) => question.id), token, durationSeconds);
      navigate('/dashboard', {
        state: {
          quizResult: {
            type: 'review',
            passed: submission.passed,
            score: submission.score,
            maxScore: submission.max_score,
            percent: submission.percent,
            recommendationReason:
              submission.proficiencyBand === 'remedial'
                ? 'Review quiz indicates weak retention. Revisit the listed weak topics before retaking.'
                : submission.proficiencyBand === 'advanced'
                  ? 'Review quiz indicates strong retention. Move on to bonus challenges.'
                  : 'Review quiz indicates stable progress with a few areas worth revisiting.'
          }
        }
      });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-card">
        <h1>Review Quiz</h1>
        <p>Answer questions from multiple units to evaluate retention and identify weak topics.</p>
        {adaptiveFocus.length > 0 && (
          <p className="adaptive-banner review">
            Adaptive focus: this review prioritizes {adaptiveFocus.join(', ')} because they were weaker in previous attempts.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="page-card" style={{ marginTop: '1rem' }}>
        {questions.map((question, index) => (
          <div key={question.id} className="question-row">
            <div className="question-heading-row">
              <h4>{index + 1}. {question.question}</h4>
              <span className={`badge ${question.difficulty === 'hard' ? 'danger' : question.difficulty === 'easy' ? 'success' : 'warning'}`}>
                {question.difficulty}
              </span>
            </div>
            <p className="question-topic">Topic: {question.topic}</p>
            {question.options.map((option, optionIndex) => (
              <button
                key={optionIndex}
                type="button"
                className={`option-button ${answers[index] === optionIndex ? 'selected' : ''}`}
                onClick={() => selectOption(index, optionIndex)}
              >
                {option}
              </button>
            ))}
            {question.hint && (
              <div className="hint-box">
                <button
                  type="button"
                  className="secondary hint-toggle"
                  onClick={() => setVisibleHints((current) => ({ ...current, [question.id]: !current[question.id] }))}
                >
                  {visibleHints[question.id] ? 'Hide hint' : 'Show hint'}
                </button>
                {visibleHints[question.id] && <p className="hint-copy">{question.hint}</p>}
              </div>
            )}
          </div>
        ))}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <button className="primary" type="submit">Submit</button>
          <button className="secondary" type="button" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
        </div>
        {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      </form>
    </div>
  );
}
