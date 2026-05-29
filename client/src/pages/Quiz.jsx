import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchUnitQuiz, submitUnitQuiz, fetchUnit } from '../api';
import { getToken } from '../auth';

export default function Quiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getToken();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [unit, setUnit] = useState(null);
  const [error, setError] = useState('');
  const [lockedMessage, setLockedMessage] = useState('');
  const [adaptiveMode, setAdaptiveMode] = useState('');
  const [advancedChallengeUnlocked, setAdvancedChallengeUnlocked] = useState(false);
  const [visibleHints, setVisibleHints] = useState({});
  const [answerChanges, setAnswerChanges] = useState({});
  const [startedAt, setStartedAt] = useState(Date.now());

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
        setAdaptiveMode(quizData.adaptiveMode);
        setAdvancedChallengeUnlocked(Boolean(quizData.advancedChallengeUnlocked));
        setAnswers(Array(quizData.questions.length).fill(null));
        setVisibleHints({});
        setAnswerChanges({});
        setStartedAt(Date.now());
      } catch (err) {
        if (err.status === 403 && err.code === 'UNIT_LOCKED') {
          setLockedMessage('Complete the previous unit to unlock this lesson.');
        } else {
          setError(err.message);
        }
      }
    }

    load();
  }, [id, token, navigate]);

  useEffect(() => {
    if (!questions.length) return undefined;

    const timer = window.setTimeout(() => {
      setVisibleHints((current) => {
        const next = { ...current };
        questions.forEach((question, index) => {
          if (answers[index] === null) {
            next[question.id] = true;
          }
        });
        return next;
      });
    }, 25000);

    return () => window.clearTimeout(timer);
  }, [questions, answers]);

  function selectOption(index, optionIndex) {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = optionIndex;
      return next;
    });

    setAnswerChanges((prev) => {
      const next = { ...prev, [index]: (prev[index] || 0) + 1 };
      if (next[index] >= 2) {
        setVisibleHints((current) => ({ ...current, [questions[index].id]: true }));
      }
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      const durationSeconds = Math.max(Math.round((Date.now() - startedAt) / 1000), 0);
      const submission = await submitUnitQuiz(id, answers, token, durationSeconds);
      navigate('/dashboard', {
        state: {
          quizResult: {
            type: 'unit',
            unitTitle: unit?.title || 'this unit',
            passed: submission.passed,
            score: submission.score,
            maxScore: submission.max_score,
            percent: submission.percent,
            recommendationReason: submission.recommendationReason,
            proficiencyBand: submission.proficiencyBand,
            weakTopics: submission.weakTopics || []
          }
        }
      });
    } catch (err) {
      setError(err.message);
    }
  }

  const adaptiveLabel = useMemo(() => {
    if (adaptiveMode === 'easier-questions-and-review') return 'Adaptive mode: easier question set with more review support.';
    if (adaptiveMode === 'bonus-challenge') return 'Adaptive mode: advanced challenge with harder and bonus questions.';
    return 'Adaptive mode: standard progression set.';
  }, [adaptiveMode]);

  if (lockedMessage) {
    return (
      <div className="page-card lock-panel">
        <h1>Quiz Locked</h1>
        <p>{lockedMessage}</p>
        <button className="secondary" type="button" onClick={() => navigate('/dashboard?section=units')}>
          Back to Units
        </button>
      </div>
    );
  }

  if (error && !questions.length) {
    return (
      <div className="page-card">
        <h1>Quiz unavailable</h1>
        <p style={{ color: 'var(--danger)' }}>{error}</p>
      </div>
    );
  }

  if (!questions.length) {
    return <p>Loading quiz...</p>;
  }

  return (
    <div>
      <div className="page-card">
        <h1>Quiz: {unit?.title || 'Unit'}</h1>
        <p>{adaptiveLabel}</p>
        {advancedChallengeUnlocked && (
          <p className="adaptive-banner strong">Strong previous performance detected. Bonus questions are unlocked.</p>
        )}
        {adaptiveMode === 'easier-questions-and-review' && (
          <p className="adaptive-banner review">This set prioritizes easier questions and hint-supported review.</p>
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
          <button className="primary" type="submit">Submit Answers</button>
          <button className="secondary" type="button" onClick={() => navigate(`/units/${id}`)}>Back to Unit</button>
        </div>
        {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      </form>
    </div>
  );
}
