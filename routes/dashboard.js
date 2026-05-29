const express = require('express');
const pool = require('../db/pool');
const { authorize } = require('../middleware/auth');
const { getUnitsWithStatus, getWeakTopicRows } = require('./learning');

const router = express.Router();

function formatDurationLabel(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.round((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

router.get('/', authorize, async (req, res, next) => {
  try {
    const [rows, weakTopics, frequentMistakesResult, reviewAttempts, timeSummaryResult] = await Promise.all([
      getUnitsWithStatus(req.user.userId),
      getWeakTopicRows(req.user.userId, 4),
      pool.query(
        `SELECT q.id AS question_id,
                q.question,
                q.topic,
                q.unit_id,
                COUNT(*) FILTER (WHERE d.is_correct = false) AS misses,
                COUNT(*) AS attempts
         FROM question_attempt_details d
         JOIN quiz_questions q ON q.id = d.question_id
         WHERE d.user_id = $1
         GROUP BY q.id, q.question, q.topic, q.unit_id
         HAVING COUNT(*) FILTER (WHERE d.is_correct = false) > 0
         ORDER BY misses DESC, attempts DESC, q.id
         LIMIT 5`,
        [req.user.userId]
      ),
      pool.query(
        `SELECT score, max_score, passed, created_at
         FROM quiz_attempts
         WHERE user_id = $1 AND is_review = true
         ORDER BY created_at DESC
         LIMIT 1`,
        [req.user.userId]
      ),
      pool.query(
        `SELECT COALESCE(SUM(duration_seconds), 0) AS total_learning_time_seconds,
                COALESCE(COUNT(*), 0) AS total_visits
         FROM unit_visits
         WHERE user_id = $1`,
        [req.user.userId]
      )
    ]);

    const totalUnits = rows.length;
    const completedUnits = rows.filter((row) => row.passed).length;
    const attemptedUnits = rows.filter((row) => row.total_attempts > 0).length;
    const averageScore = Math.round(
      rows.reduce((sum, row) => sum + row.best_score, 0) / Math.max(totalUnits, 1)
    );
    const totalAttempts = rows.reduce((sum, row) => sum + row.total_attempts, 0);
    const totalLearningTimeSeconds = parseInt(timeSummaryResult.rows[0].total_learning_time_seconds, 10) || 0;
    const totalVisits = parseInt(timeSummaryResult.rows[0].total_visits, 10) || 0;

    const unlockedUnpassed = rows.find((row) => row.unlocked && !row.passed);
    const lockedUnit = rows.find((row) => !row.unlocked);
    const previousUnit = lockedUnit
      ? rows.find((row) => row.sequence === lockedUnit.sequence - 1)
      : null;
    const strongestUnit = [...rows].sort((a, b) => b.best_score - a.best_score)[0];
    const weakestUnit = [...rows]
      .filter((row) => row.total_attempts > 0)
      .sort((a, b) => a.best_score - b.best_score)[0];
    const lastReviewAttempt = reviewAttempts.rows[0];

    const recommendations = [];

    if (attemptedUnits === 0 && rows[0]) {
      recommendations.push({
        type: 'start',
        unitId: rows[0].id,
        title: `Start ${rows[0].title}`,
        message: 'Begin with the first lesson to activate progress tracking and adaptive guidance.',
        reason: 'No quiz attempts have been recorded yet, so the system needs an initial baseline.'
      });
    }

    weakTopics.slice(0, 2).forEach((topicRow) => {
      const targetUnit = rows.find((row) => row.id === topicRow.unit_id);
      if (!targetUnit) return;

      recommendations.push({
        type: 'review',
        unitId: targetUnit.id,
        title: `Review ${targetUnit.title}`,
        message:
          targetUnit.best_score < 60
            ? 'Return to the lesson, focus on the simpler examples, and retry the easier quiz path.'
            : 'Revisit this topic briefly and then continue with the normal progression path.',
        reason: `You struggled with ${topicRow.topic}. Accuracy there is ${topicRow.accuracy}% across ${topicRow.attempts} attempts.`
      });
    });

    if (unlockedUnpassed) {
      recommendations.push({
        type: unlockedUnpassed.best_score < 60 ? 'remedial' : 'continue',
        unitId: unlockedUnpassed.id,
        title: unlockedUnpassed.best_score < 60 ? `Strengthen ${unlockedUnpassed.title}` : `Continue ${unlockedUnpassed.title}`,
        message:
          unlockedUnpassed.best_score < 60
            ? 'Use theory notes, beginner tips, and hints before attempting the easier question set again.'
            : 'You are close to the target. Review one weak section and retry the lesson quiz.',
        reason: `Current best score: ${unlockedUnpassed.best_score}%.`
      });
    }

    if (lockedUnit && previousUnit) {
      recommendations.push({
        type: 'unlock',
        unitId: previousUnit.id,
        title: `Unlock ${lockedUnit.title}`,
        message: 'Improve the previous lesson score to open the next unit.',
        reason: `You need ${Math.max(lockedUnit.unlock_score - previousUnit.best_score, 0)} more percentage points in ${previousUnit.title}.`
      });
    }

    if (strongestUnit && strongestUnit.advanced_challenge_unlocked) {
      recommendations.push({
        type: 'bonus',
        unitId: strongestUnit.id,
        title: `Take the bonus challenge in ${strongestUnit.title}`,
        message: 'Your high score unlocked harder or bonus-level questions.',
        reason: `Best score ${strongestUnit.best_score}% is above the advanced threshold.`
      });
    }

    if (completedUnits === totalUnits && totalUnits > 0) {
      recommendations.push({
        type: 'review-quiz',
        unitId: null,
        title: 'Run the cross-unit review quiz',
        message: 'Use the review quiz to verify memory and understanding across multiple lessons.',
        reason: lastReviewAttempt
          ? `Latest review score: ${Math.round((lastReviewAttempt.score * 100) / Math.max(lastReviewAttempt.max_score, 1))}%.`
          : 'No review quiz attempt has been recorded yet.'
      });
    }

    const summary = {
      totalUnits,
      completedUnits,
      averageScore,
      completionRate: Math.round((completedUnits / Math.max(totalUnits, 1)) * 100),
      totalAttempts,
      totalVisits,
      totalLearningTimeSeconds,
      totalLearningTimeLabel: formatDurationLabel(totalLearningTimeSeconds)
    };

    const stats = rows.map((row) => ({
      id: row.id,
      title: row.title,
      sequence: row.sequence,
      unlocked: row.unlocked,
      passed: row.passed,
      best_score: row.best_score,
      average_score: row.average_score,
      total_attempts: row.total_attempts,
      total_visits: row.total_visits,
      learning_time_seconds: row.learning_time_seconds,
      proficiency_band: row.proficiency_band,
      advanced_challenge_unlocked: row.advanced_challenge_unlocked
    }));

    const weakTopicCards = weakTopics.map((row) => ({
      ...row,
      reason:
        row.accuracy < 60
          ? `You struggled with ${row.topic}. Review this section before attempting harder questions.`
          : `You have partial understanding of ${row.topic}. A short review should help.`
    }));

    const frequentMistakes = frequentMistakesResult.rows.map((row) => ({
      questionId: row.question_id,
      question: row.question,
      topic: row.topic,
      unitId: row.unit_id,
      misses: parseInt(row.misses, 10) || 0,
      attempts: parseInt(row.attempts, 10) || 0
    }));

    res.json({
      stats,
      summary,
      recommendations: recommendations.filter(
        (item, index, array) => index === array.findIndex((candidate) => candidate.title === item.title)
      ).slice(0, 4),
      weakTopics: weakTopicCards,
      frequentMistakes,
      highlights: {
        strongestUnit: strongestUnit
          ? { title: strongestUnit.title, bestScore: strongestUnit.best_score }
          : null,
        weakestUnit: weakestUnit
          ? { title: weakestUnit.title, bestScore: weakestUnit.best_score }
          : null
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
