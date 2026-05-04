import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchReviewQuiz, submitReviewQuiz } from '../api';
import { getToken } from '../auth';

export default function ReviewQuiz() {
  const navigate = useNavigate();
  const token = getToken();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    async function load() {
      try {
        const data = await fetchReviewQuiz(token);
        setQuestions(data.questions);
        setAnswers(Array(data.questions.length).fill(null));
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
      const submission = await submitReviewQuiz(answers, token);
      setResult(submission);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-card">
        <h1>Επαναληπτικό Quiz</h1>
        <p>Απάντησε σε ερωτήσεις από όλες τις ενότητες για να αξιολογήσεις την πρόοδο σου.</p>
      </div>

      <form onSubmit={handleSubmit} className="page-card" style={{ marginTop: '1rem' }}>
        {questions.map((question, index) => (
          <div key={question.id} className="question-row">
            <h4>{index + 1}. {question.question}</h4>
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
          </div>
        ))}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <button className="primary" type="submit">Υποβολή</button>
          <button className="secondary" type="button" onClick={() => navigate('/dashboard')}>Επιστροφή στο Dashboard</button>
        </div>
        {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      </form>

      {result && (
        <div className="page-card" style={{ marginTop: '1rem' }}>
          <h3>Αποτέλεσμα</h3>
          <p>Score: {result.score}/{result.max_score}</p>
          <p>{result.passed ? 'Συγχαρητήρια! Καλός ρυθμός μάθησης.' : 'Χρειάζεται επανάληψη σημείων που αντιμετώπισες δυσκολία.'}</p>
        </div>
      )}
    </div>
  );
}
