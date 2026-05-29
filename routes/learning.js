const pool = require('../db/pool');

function toInt(value) {
  return parseInt(value, 10) || 0;
}

function getProficiencyBand(score) {
  if (score < 60) return 'remedial';
  if (score > 85) return 'advanced';
  return 'guided';
}

function getRecommendationPath(score) {
  if (score < 60) return 'review-foundations';
  if (score > 85) return 'bonus-challenge';
  return 'continue-normal';
}

async function getUnitsWithStatus(userId, options = {}) {
  const includeContent = Boolean(options.includeContent);
  const [unitsResult, attemptsResult, visitsResult] = await Promise.all([
    pool.query(
      `SELECT id, title, slug, overview,
              ${includeContent ? 'content, code_example, theory_sections, extra_examples, beginner_tips, common_mistakes, practice_prompts, image_url, video_url,' : ''}
              sequence, unlock_score, advanced
       FROM units
       ORDER BY sequence`
    ),
    pool.query(
      `SELECT unit_id,
              COUNT(*) AS total_attempts,
              COALESCE(MAX(ROUND(score * 100.0 / NULLIF(max_score, 0))), 0) AS best_score,
              COALESCE(ROUND(AVG(score * 100.0 / NULLIF(max_score, 0))), 0) AS average_score,
              BOOL_OR(passed) AS passed,
              MAX(created_at) AS last_attempt_at
       FROM quiz_attempts
       WHERE user_id = $1 AND is_review = false
       GROUP BY unit_id`,
      [userId]
    ),
    pool.query(
      `SELECT unit_id,
              COUNT(*) AS total_visits,
              COALESCE(SUM(duration_seconds), 0) AS learning_time_seconds,
              MAX(visited_at) AS last_visit_at
       FROM unit_visits
       WHERE user_id = $1
       GROUP BY unit_id`,
      [userId]
    )
  ]);

  const attemptMap = new Map(
    attemptsResult.rows.map((row) => [
      row.unit_id,
      {
        total_attempts: toInt(row.total_attempts),
        best_score: toInt(row.best_score),
        average_score: toInt(row.average_score),
        passed: Boolean(row.passed),
        last_attempt_at: row.last_attempt_at
      }
    ])
  );

  const visitMap = new Map(
    visitsResult.rows.map((row) => [
      row.unit_id,
      {
        total_visits: toInt(row.total_visits),
        learning_time_seconds: toInt(row.learning_time_seconds),
        last_visit_at: row.last_visit_at
      }
    ])
  );

  const units = unitsResult.rows.map((unit) => ({
    ...unit,
    ...attemptMap.get(unit.id),
    ...visitMap.get(unit.id),
    total_attempts: attemptMap.get(unit.id)?.total_attempts || 0,
    best_score: attemptMap.get(unit.id)?.best_score || 0,
    average_score: attemptMap.get(unit.id)?.average_score || 0,
    passed: attemptMap.get(unit.id)?.passed || false,
    total_visits: visitMap.get(unit.id)?.total_visits || 0,
    learning_time_seconds: visitMap.get(unit.id)?.learning_time_seconds || 0,
    unlocked: false,
    proficiency_band: 'guided',
    advanced_challenge_unlocked: false
  }));

  const bestBySequence = {};

  return units.map((unit) => {
    const previousBest = bestBySequence[unit.sequence - 1] || 0;
    const unlocked = unit.sequence === 1 || previousBest >= unit.unlock_score;
    const proficiencyBand = getProficiencyBand(unit.best_score);
    const advancedChallengeUnlocked = unit.best_score > 85 || (unit.advanced && unit.passed);

    bestBySequence[unit.sequence] = unit.best_score;

    return {
      ...unit,
      unlocked,
      proficiency_band: proficiencyBand,
      advanced_challenge_unlocked: advancedChallengeUnlocked
    };
  });
}

async function getUnitWithAccess(userId, unitId) {
  const units = await getUnitsWithStatus(userId, { includeContent: true });
  return units.find((unit) => unit.id === unitId) || null;
}

async function getWeakTopicRows(userId, limit = 5) {
  const result = await pool.query(
    `SELECT q.topic,
            q.unit_id,
            COUNT(*) FILTER (WHERE d.is_correct = false) AS misses,
            COUNT(*) AS attempts,
            ROUND(
              100.0 * COUNT(*) FILTER (WHERE d.is_correct = true) / NULLIF(COUNT(*), 0)
            ) AS accuracy
     FROM question_attempt_details d
     JOIN quiz_questions q ON q.id = d.question_id
     WHERE d.user_id = $1
     GROUP BY q.topic, q.unit_id
     HAVING COUNT(*) FILTER (WHERE d.is_correct = false) > 0
     ORDER BY misses DESC, accuracy ASC, attempts DESC
     LIMIT $2`,
    [userId, limit]
  );

  return result.rows.map((row) => ({
    topic: row.topic,
    unit_id: row.unit_id,
    misses: toInt(row.misses),
    attempts: toInt(row.attempts),
    accuracy: toInt(row.accuracy)
  }));
}

module.exports = {
  getProficiencyBand,
  getRecommendationPath,
  getUnitsWithStatus,
  getUnitWithAccess,
  getWeakTopicRows
};
