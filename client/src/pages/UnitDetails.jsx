import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchUnit, startUnitVisit, finishUnitVisit } from '../api';
import { getToken } from '../auth';

function SectionList({ title, items, ordered = false }) {
  if (!items?.length) return null;

  const ListTag = ordered ? 'ol' : 'ul';

  return (
    <div className="card unit-rich-card">
      <h3>{title}</h3>
      <ListTag className="unit-bullet-list">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ListTag>
    </div>
  );
}

export default function UnitDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getToken();
  const [unit, setUnit] = useState(null);
  const [error, setError] = useState('');
  const [lockedMessage, setLockedMessage] = useState('');
  const visitIdRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  const visitClosedRef = useRef(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return undefined;
    }

    let active = true;

    async function load() {
      try {
        const data = await fetchUnit(id, token);
        if (!active) return;

        setUnit(data.unit);
        setLockedMessage('');
        setError('');
        startTimeRef.current = Date.now();

        const visitData = await startUnitVisit(id, token);
        if (active) {
          visitIdRef.current = visitData.visit.id;
          visitClosedRef.current = false;
        }
      } catch (err) {
        if (!active) return;

        if (err.status === 403 && err.code === 'UNIT_LOCKED') {
          setLockedMessage('Complete the previous unit to unlock this lesson.');
        } else {
          setError(err.message);
        }
      }
    }

    async function closeVisit(completed = false) {
      if (!visitIdRef.current || visitClosedRef.current) return;
      visitClosedRef.current = true;

      const durationSeconds = Math.max(Math.round((Date.now() - startTimeRef.current) / 1000), 0);

      try {
        await finishUnitVisit(id, visitIdRef.current, durationSeconds, token, completed);
      } catch {
        // Ignore tracking failures during navigation cleanup.
      }
    }

    function handlePageHide() {
      void closeVisit(false);
    }

    load();
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      active = false;
      window.removeEventListener('pagehide', handlePageHide);
      void closeVisit(false);
    };
  }, [id, token, navigate]);

  async function handleStartQuiz() {
    if (visitIdRef.current && !visitClosedRef.current) {
      const durationSeconds = Math.max(Math.round((Date.now() - startTimeRef.current) / 1000), 0);
      try {
        await finishUnitVisit(id, visitIdRef.current, durationSeconds, token, true);
      } catch {
        // Ignore if the visit update fails right before quiz navigation.
      }
      visitClosedRef.current = true;
    }

    navigate(`/units/${id}/quiz`);
  }

  if (lockedMessage) {
    return (
      <div className="page-card lock-panel">
        <h1>Lesson Locked</h1>
        <p>{lockedMessage}</p>
        <div className="lock-actions">
          <Link to="/dashboard?section=units"><button className="secondary">Back to Units</button></Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-card">
        <h1>Unit unavailable</h1>
        <p style={{ color: 'var(--danger)' }}>{error}</p>
      </div>
    );
  }

  if (!unit) {
    return <p>Loading unit...</p>;
  }

  return (
    <div className="unit-details-layout">
      <div className="page-card unit-hero-card">
        <p className="workspace-kicker">Lesson {unit.sequence}</p>
        <div className="unit-hero-header">
          <div>
            <h1>{unit.title}</h1>
            <p>{unit.overview}</p>
          </div>
          <div className="unit-meta-stack">
            <span className={`badge ${unit.passed ? 'success' : unit.unlocked ? 'warning' : 'locked'}`}>
              {unit.passed ? 'Completed' : unit.unlocked ? 'Unlocked' : 'Locked'}
            </span>
            <span className="unit-meta-pill">Best score {unit.best_score}%</span>
            <span className="unit-meta-pill">Learning time {Math.round(unit.learning_time_seconds / 60)}m</span>
          </div>
        </div>
        {(unit.image_url || unit.video_url) && (
          <div className="unit-media-strip">
            {unit.image_url && (
              <a href={unit.image_url} target="_blank" rel="noreferrer" className="unit-media-link">
                Image resource
              </a>
            )}
            {unit.video_url && (
              <a href={unit.video_url} target="_blank" rel="noreferrer" className="unit-media-link">
                Video resource
              </a>
            )}
          </div>
        )}
      </div>

      <div className="grid-2 unit-content-grid">
        <div className="card unit-rich-card">
          <h3>Core lesson</h3>
          <p className="unit-copy">{unit.content}</p>
        </div>

        <div className="card unit-rich-card">
          <h3>Main code example</h3>
          <pre className="code-sample">{unit.code_example}</pre>
        </div>
      </div>

      <div className="grid-2 unit-content-grid">
        {(unit.theory_sections || []).map((section, index) => (
          <div key={index} className="card unit-rich-card">
            <h3>{section.heading}</h3>
            <p className="unit-copy">{section.body}</p>
          </div>
        ))}
      </div>

      <div className="card unit-rich-card">
        <h3>Extra code examples</h3>
        <div className="extra-example-grid">
          {(unit.extra_examples || []).map((example, index) => (
            <div key={index} className="extra-example-card">
              <h4>{example.title}</h4>
              <pre className="code-sample">{example.code}</pre>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-3 unit-support-grid">
        <SectionList title="Beginner tips" items={unit.beginner_tips} />
        <SectionList title="Common mistakes" items={unit.common_mistakes} />
        <SectionList title="Practice prompts" items={unit.practice_prompts} ordered />
      </div>

      <div className="unit-action-row">
        <button className="primary" type="button" onClick={handleStartQuiz}>
          Start Quiz
        </button>
        <Link to="/dashboard?section=units"><button className="secondary">Back to Units</button></Link>
      </div>
    </div>
  );
}
