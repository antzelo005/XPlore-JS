const express = require('express');
const pool = require('../db/pool');
const { authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', authorize, async (req, res, next) => {
  try {
    const attemptsResult = await pool.query(
      `SELECT unit_id, COUNT(*) as attempts, MAX(score) as best_score, BOOL_OR(passed) as passed, MAX(created_at) as last_attempt
       FROM quiz_attempts
       WHERE user_id = $1 AND is_review = false
       GROUP BY unit_id`,
      [req.user.userId]
    );

    const attempts = attemptsResult.rows.map((row) => ({
      unit_id: row.unit_id,
      attempts: parseInt(row.attempts, 10),
      best_score: parseInt(row.best_score, 10),
      passed: row.passed,
      last_attempt: row.last_attempt
    }));

    const overallResult = await pool.query(
      `SELECT COUNT(*) as total_attempts, COALESCE(AVG(score * 100.0 / NULLIF(max_score, 0)), 0) as average_percent
       FROM quiz_attempts
       WHERE user_id = $1 AND is_review = false`,
      [req.user.userId]
    );

    res.json({ attempts, progress: overallResult.rows[0] });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
