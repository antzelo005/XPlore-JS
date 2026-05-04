const express = require('express');
const pool = require('../db/pool');
const { authorize } = require('../middleware/auth');

const router = express.Router();

function buildUnitRows(rows) {
  const scoreBySequence = {};

  const normalized = rows.map((row) => {
    const normalizedRow = {
      ...row,
      best_score: parseInt(row.best_score, 10) || 0,
      attempts: parseInt(row.attempts, 10) || 0,
      passed: Boolean(row.passed)
    };

    scoreBySequence[normalizedRow.sequence] = normalizedRow.best_score;
    return normalizedRow;
  });

  return normalized.map((row) => ({
    ...row,
    unlocked: row.sequence === 1 || (scoreBySequence[row.sequence - 1] || 0) >= row.unlock_score
  }));
}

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

    const reviewAttempts = await pool.query(
      `SELECT score, max_score, passed, created_at
       FROM quiz_attempts
       WHERE user_id = $1 AND is_review = true
       ORDER BY created_at DESC
       LIMIT 1`,
      [req.user.userId]
    );

    const rows = buildUnitRows(stats.rows);
    const totalUnits = rows.length;
    const completedUnits = rows.filter((row) => row.passed).length;
    const attemptedUnits = rows.filter((row) => row.attempts > 0).length;
    const averageScore = rows.reduce((sum, row) => sum + row.best_score, 0) / Math.max(totalUnits, 1);

    const unlockedUnpassed = rows.find((row) => row.unlocked && !row.passed);
    const unlockedUnattempted = rows.find((row) => row.unlocked && row.attempts === 0);
    const weakestPassed = [...rows]
      .filter((row) => row.passed)
      .sort((a, b) => a.best_score - b.best_score)[0];
    const repeatedStruggle = [...rows]
      .filter((row) => !row.passed && row.attempts >= 2)
      .sort((a, b) => b.attempts - a.attempts || a.best_score - b.best_score)[0];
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
    const lockedUnit = rows.find((row) => !row.unlocked);
    const previousUnit = lockedUnit
      ? rows.find((row) => row.sequence === lockedUnit.sequence - 1)
      : null;
    const lastReviewAttempt = reviewAttempts.rows[0];

    const recommendations = [];

    if (attemptedUnits === 0) {
      recommendations.push({
        type: 'start',
        unitId: rows[0]?.id || null,
        title: 'Start with Unit 1',
        message: 'Take the first quiz to unlock progress tracking and smarter recommendations.'
      });
    } else {
      if (repeatedStruggle) {
        recommendations.push({
          type: 'struggle',
          unitId: repeatedStruggle.id,
          title: `Retry ${repeatedStruggle.title}`,
          message: `You have attempted this unit ${repeatedStruggle.attempts} times. Slow down, review the lesson, and try again.`
        });
      }

      reviewRecommendations.forEach((item) => {
        if (!recommendations.some((existing) => existing.unitId === item.unitId)) {
          recommendations.push(item);
        }
      });

      if (!recommendations.length && unlockedUnattempted) {
        recommendations.push({
          type: 'next',
          unitId: unlockedUnattempted.id,
          title: `Start ${unlockedUnattempted.title}`,
          message: 'This unit is already unlocked and is the clearest next step for your progress.'
        });
      }

      if (!recommendations.length && unlockedUnpassed) {
        recommendations.push({
          type: 'continue',
          unitId: unlockedUnpassed.id,
          title: `Continue ${unlockedUnpassed.title}`,
          message: `Your best score is ${unlockedUnpassed.best_score}%. A stronger retry here will move you forward faster.`
        });
      }

      if (!recommendations.length && lockedUnit && previousUnit) {
        const needed = Math.max(lockedUnit.unlock_score - previousUnit.best_score, 0);
        recommendations.push({
          type: 'unlock',
          unitId: previousUnit.id,
          title: `Unlock ${lockedUnit.title}`,
          message: `Improve ${previousUnit.title} by ${needed}% more to unlock the next unit.`
        });
      }

      if (!recommendations.length && completedUnits === totalUnits) {
        if (!lastReviewAttempt) {
          recommendations.push({
            type: 'review-quiz',
            unitId: null,
            title: 'Take the review quiz',
            message: 'You completed every unit. Use the review quiz to test your full-course retention.'
          });
        } else if (!lastReviewAttempt.passed) {
          recommendations.push({
            type: 'review-quiz-retry',
            unitId: null,
            title: 'Retry the review quiz',
            message: 'You finished all units, but the latest review quiz did not pass. Retry it to validate retention.'
          });
        } else if (weakestPassed && weakestPassed.best_score < 85) {
          recommendations.push({
            type: 'mastery',
            unitId: weakestPassed.id,
            title: `Sharpen ${weakestPassed.title}`,
            message: `You passed everything, but this is still your weakest completed unit at ${weakestPassed.best_score}%.`
          });
        } else {
          recommendations.push({
            type: 'momentum',
            unitId: null,
            title: 'Strong overall progress',
            message: 'You have passed all units with solid results. Retake the review quiz anytime to stay sharp.'
          });
        }
      }
    }

    const summary = {
      totalUnits,
      completedUnits,
      averageScore: Math.round(averageScore),
      completionRate: Math.round((completedUnits / Math.max(totalUnits, 1)) * 100)
    };

    res.json({ stats: rows, summary, recommendations: recommendations.slice(0, 3) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
