const express = require('express');
const pool = require('../db/pool');
const { authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', authorize, async (req, res, next) => {
  try {
    const [attemptsResult, visitsResult] = await Promise.all([
      pool.query(
        `SELECT unit_id,
                COUNT(*) AS attempts,
                ROUND(AVG(score * 100.0 / NULLIF(max_score, 0))) AS average_score,
                MAX(ROUND(score * 100.0 / NULLIF(max_score, 0))) AS best_score,
                BOOL_OR(passed) AS passed,
                MAX(created_at) AS last_attempt
         FROM quiz_attempts
         WHERE user_id = $1 AND is_review = false
         GROUP BY unit_id`,
        [req.user.userId]
      ),
      pool.query(
        `SELECT unit_id,
                COUNT(*) AS total_visits,
                COALESCE(SUM(duration_seconds), 0) AS learning_time_seconds
         FROM unit_visits
         WHERE user_id = $1
         GROUP BY unit_id`,
        [req.user.userId]
      )
    ]);

    const visitMap = new Map(
      visitsResult.rows.map((row) => [
        row.unit_id,
        {
          total_visits: parseInt(row.total_visits, 10) || 0,
          learning_time_seconds: parseInt(row.learning_time_seconds, 10) || 0
        }
      ])
    );

    const attempts = attemptsResult.rows.map((row) => ({
      unit_id: row.unit_id,
      attempts: parseInt(row.attempts, 10) || 0,
      average_score: parseInt(row.average_score, 10) || 0,
      best_score: parseInt(row.best_score, 10) || 0,
      passed: Boolean(row.passed),
      last_attempt: row.last_attempt,
      total_visits: visitMap.get(row.unit_id)?.total_visits || 0,
      learning_time_seconds: visitMap.get(row.unit_id)?.learning_time_seconds || 0
    }));

    const progress = {
      total_attempts: attempts.reduce((sum, item) => sum + item.attempts, 0),
      total_learning_time_seconds: [...visitMap.values()].reduce((sum, item) => sum + item.learning_time_seconds, 0)
    };

    res.json({ attempts, progress });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
