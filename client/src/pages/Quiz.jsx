import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchUnitQuiz, submitUnitQuiz, fetchUnit } from '../api';
import { getToken } from '../auth';

export default function Quiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getToken();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [unit, setUnit] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    async function load() {
      try {
        const [quizData, unitData] = await Promise.all([fetchUnitQuiz(id, token), fetchUnit(id, token)]);
        setQuestions(quizData.questions);
        setUnit(unitData.unit);
        setAnswers(Array(quizData.questions.length).fill(null));
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id, token, navigate]);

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
      const submission = await submitUnitQuiz(id, answers, token);
      setResult(submission);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!questions.length) {
    return <p>Loading quiz...</p>;
  }

  return (
    <div>
      <div className="page-card">
        <h1>Quiz: {unit?.title || 'Unit'}</h1>
        <p>Answer correctly and see how your progress improves.</p>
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
          <button className="primary" type="submit">Submit Answers</button>
          <button className="secondary" type="button" onClick={() => navigate(`/units/${id}`)}>Back to Unit</button>
        </div>
        {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      </form>

      {result && (
        <div className="page-card" style={{ marginTop: '1rem' }}>
          <h3>Result</h3>
          <p>Score: {result.score}/{result.max_score}</p>
          <p>{result.passed ? 'Good work. You can continue to the next unit.' : 'Review the theory and try again.'}</p>
          {result.detail.map((item) => {
            const question = questions.find((q) => q.id === item.questionId);
            return (
              <div key={item.questionId} style={{ marginTop: '1rem' }}>
                <p className={`question-result ${item.isCorrect ? 'correct' : 'incorrect'}`}>
                  {item.isCorrect ? 'Correct' : 'Incorrect'}
                </p>
                {!item.isCorrect && question && (
                  <p>Correct answer: {question.options[item.correct]}</p>
                )}
                <small>{item.explanation}</small>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
