const express = require('express');
const pool = require('../db/pool');
const { authorize } = require('../middleware/auth');

const router = express.Router();

async function mapUnitStatus(units, attempts) {
  const bestByUnit = {};
  attempts.rows.forEach((attempt) => {
    const current = bestByUnit[attempt.unit_id] || { best_score: 0, attempts: 0, passed: false };
    current.attempts += parseInt(attempt.attempts, 10);
    if (attempt.best_score > current.best_score) {
      current.best_score = attempt.best_score;
    }
    if (attempt.passed) {
      current.passed = true;
    }
    bestByUnit[attempt.unit_id] = current;
  });

  const scoreBySequence = {};
  attempts.rows.forEach((attempt) => {
    const unit = units.rows.find((unitRow) => unitRow.id === attempt.unit_id);
    if (unit) {
      scoreBySequence[unit.sequence] = Math.max(scoreBySequence[unit.sequence] || 0, parseInt(attempt.best_score, 10));
    }
  });

  return units.rows.map((unit) => {
    const status = bestByUnit[unit.id] || { best_score: 0, attempts: 0, passed: false };
    const previousBest = scoreBySequence[unit.sequence - 1] || 0;
    return {
      ...unit,
      best_score: parseInt(status.best_score, 10),
      attempts: parseInt(status.attempts, 10),
      passed: status.passed,
      unlocked: unit.sequence === 1 || previousBest >= unit.unlock_score
    };
  });
}

router.get('/', authorize, async (req, res, next) => {
  try {
    const units = await pool.query('SELECT id, title, slug, overview, sequence, unlock_score, advanced FROM units ORDER BY sequence');
    const attempts = await pool.query(
      `SELECT unit_id, COUNT(*) as attempts, MAX(ROUND(score * 100.0 / NULLIF(max_score, 1))) as best_score, BOOL_OR(passed) as passed
       FROM quiz_attempts
       WHERE user_id = $1 AND is_review = false
       GROUP BY unit_id`,
      [req.user.userId]
    );

    const mapped = await mapUnitStatus(units, attempts);
    res.json({ units: mapped });
  } catch (error) {
    next(error);
  }
});

router.get('/review-quiz', authorize, async (req, res, next) => {
  try {
    const reviewResult = await pool.query(
      'SELECT id, question, options FROM quiz_questions WHERE is_review = true ORDER BY RANDOM() LIMIT 6'
    );
    res.json({ questions: reviewResult.rows });
  } catch (error) {
    next(error);
  }
});

router.post('/review-quiz/submit', authorize, async (req, res, next) => {
  try {
    const { answers, questionIds } = req.body;
    if (!Array.isArray(answers) || !Array.isArray(questionIds) || answers.length !== questionIds.length) {
      return res.status(400).json({ error: 'Answers and questionIds must be matching arrays' });
    }

    const reviewResult = await pool.query(
      'SELECT id, question, options, correct_index, explanation FROM quiz_questions WHERE is_review = true AND id = ANY($1::int[])',
      [questionIds]
    );

    const questionMap = new Map(reviewResult.rows.map((question) => [question.id, question]));
    const questions = questionIds.map((id) => questionMap.get(id)).filter(Boolean);

    if (questions.length !== questionIds.length) {
      return res.status(400).json({ error: 'Some review quiz questions could not be matched' });
    }
    let score = 0;
    const detail = questions.map((question, index) => {
      const selected = answers[index];
      const correct = question.correct_index;
      const isCorrect = selected === correct;
      if (isCorrect) score += 1;
      return {
        questionId: question.id,
        selected,
        correct,
        isCorrect,
        explanation: question.explanation
      };
    });

    const passed = (score / questions.length) >= 0.7;
    await pool.query(
      `INSERT INTO quiz_attempts (user_id, unit_id, score, max_score, passed, answers, is_review)
       VALUES ($1, NULL, $2, $3, $4, $5, true)`,
      [req.user.userId, score, questions.length, passed, JSON.stringify(detail)]
    );

    res.json({ score, max_score: questions.length, passed, detail });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const unitResult = await pool.query('SELECT id, title, slug, overview, content, code_example, sequence, unlock_score, advanced FROM units WHERE id = $1', [unitId]);
    if (!unitResult.rows.length) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json({ unit: unitResult.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/quiz', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const quizResult = await pool.query(
      'SELECT id, question, options, correct_index FROM quiz_questions WHERE unit_id = $1 AND is_review = false ORDER BY id',
      [unitId]
    );
    if (!quizResult.rows.length) {
      return res.status(404).json({ error: 'Quiz not found for this unit' });
    }
    const questions = quizResult.rows.map((q) => ({ id: q.id, question: q.question, options: q.options }));
    res.json({ questions });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/quiz/submit', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const { answers } = req.body;
    if (!Array.isArray(answers)) {
      return res.status(400).json({ error: 'Answers must be an array' });
    }

    const quizResult = await pool.query(
      'SELECT id, question, options, correct_index FROM quiz_questions WHERE unit_id = $1 AND is_review = false ORDER BY id',
      [unitId]
    );

    const questions = quizResult.rows;
    let score = 0;
    const detail = questions.map((question, index) => {
      const selected = answers[index];
      const correct = question.correct_index;
      const isCorrect = selected === correct;
      if (isCorrect) score += 1;
      return {
        questionId: question.id,
        selected,
        correct,
        isCorrect,
        explanation: question.explanation
      };
    });

    const passed = (score / questions.length) >= 0.7;
    await pool.query(
      `INSERT INTO quiz_attempts (user_id, unit_id, score, max_score, passed, answers, is_review)
       VALUES ($1, $2, $3, $4, $5, $6, false)`,
      [req.user.userId, unitId, score, questions.length, passed, JSON.stringify(detail)]
    );

    res.json({ score, max_score: questions.length, passed, detail });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
