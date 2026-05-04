const express = require('express');
const pool = require('../db/pool');
const { authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', authorize, async (req, res, next) => {
  try {
    const stats = await pool.query(
      `SELECT u.id, u.title, u.sequence, u.unlock_score,
        COALESCE(MAX(ROUND(a.score * 100.0 / NULLIF(a.max_score, 1))), 0) as best_score,
        COALESCE(COUNT(a.*), 0) as attempts,
        BOOL_OR(a.passed) as passed
      FROM units u
      LEFT JOIN quiz_attempts a ON a.unit_id = u.id AND a.user_id = $1 AND a.is_review = false
      GROUP BY u.id
      ORDER BY u.sequence`,
      [req.user.userId]
    );

    const rows = stats.rows.map((row) => ({
      ...row,
      best_score: parseInt(row.best_score, 10) || 0,
      attempts: parseInt(row.attempts, 10) || 0,
      passed: Boolean(row.passed)
    }));

    const totalUnits = rows.length;
    const completedUnits = rows.filter((row) => row.passed).length;
    const attemptedUnits = rows.filter((row) => row.attempts > 0).length;
    const averageScore = rows.reduce((sum, row) => sum + row.best_score, 0) / Math.max(totalUnits, 1);

    const reviewRecommendations = rows
      .filter((row) => row.attempts > 0 && row.best_score < 70)
      .sort((a, b) => a.best_score - b.best_score)
      .slice(0, 2)
      .map((row) => ({
        type: 'review',
        unitId: row.id,
        title: `Review ${row.title}`,
        message: `Your best score here is ${row.best_score}%. Revisit the material and retry the quiz.`
      }));

    const nextUnlockRecommendation = rows.find((row) => row.passed && row.best_score >= 85 && row.sequence < totalUnits);
    const firstUnattemptedUnit = rows.find((row) => row.attempts === 0);

    const recommendations = [];

    if (attemptedUnits === 0) {
      recommendations.push({
        type: 'start',
        unitId: rows[0]?.id || null,
        title: 'Start with Unit 1',
        message: 'Take the first quiz to unlock progress tracking and smarter recommendations.'
      });
    } else {
      recommendations.push(...reviewRecommendations);

      if (!reviewRecommendations.length && nextUnlockRecommendation) {
        recommendations.push({
          type: 'unlock',
          unitId: nextUnlockRecommendation.id + 1,
          title: 'Ready for the next unit',
          message: `You performed strongly in ${nextUnlockRecommendation.title}. Keep your momentum going.`
        });
      } else if (!reviewRecommendations.length && firstUnattemptedUnit) {
        recommendations.push({
          type: 'next',
          unitId: firstUnattemptedUnit.id,
          title: `Continue with ${firstUnattemptedUnit.title}`,
          message: 'This is the clearest next step to keep your progress moving.'
        });
      }
    }

    const summary = {
      totalUnits,
      completedUnits,
      averageScore: Math.round(averageScore),
      completionRate: Math.round((completedUnits / Math.max(totalUnits, 1)) * 100)
    };

    res.json({ stats: rows, summary, recommendations });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
