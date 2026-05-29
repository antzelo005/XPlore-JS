const express = require('express');
const pool = require('../db/pool');
const { authorize } = require('../middleware/auth');
const {
  getProficiencyBand,
  getRecommendationPath,
  getUnitsWithStatus,
  getUnitWithAccess,
  getWeakTopicRows
} = require('./learning');

const router = express.Router();

function sortQuestionsForBand(questions, band) {
  const weightsByBand = {
    remedial: { easy: 0, normal: 1, hard: 3 },
    guided: { normal: 0, easy: 1, hard: 2 },
    advanced: { hard: 0, normal: 1, easy: 2 }
  };

  const weights = weightsByBand[band] || weightsByBand.guided;

  return [...questions].sort((a, b) => {
    const aBonusRank = band === 'advanced' ? (a.is_bonus ? 0 : 1) : (a.is_bonus ? 1 : 0);
    const bBonusRank = band === 'advanced' ? (b.is_bonus ? 0 : 1) : (b.is_bonus ? 1 : 0);
    if (aBonusRank !== bBonusRank) return aBonusRank - bBonusRank;
    const difficultyDelta = (weights[a.difficulty] || 0) - (weights[b.difficulty] || 0);
    if (difficultyDelta !== 0) return difficultyDelta;
    return a.id - b.id;
  });
}

function selectQuestionsForBand(questions, band) {
  if (!questions.length) return [];

  if (band === 'remedial') {
    return sortQuestionsForBand(
      questions.filter((question) => !question.is_bonus && question.difficulty !== 'hard'),
      band
    ).slice(0, 5);
  }

  if (band === 'advanced') {
    return sortQuestionsForBand(
      questions.filter((question) => question.difficulty !== 'easy' || question.is_bonus),
      band
    ).slice(0, 6);
  }

  return sortQuestionsForBand(
    questions.filter((question) => !question.is_bonus),
    band
  ).slice(0, 5);
}

async function insertAttemptDetails({ attemptId, userId, unitId, detail }) {
  if (!detail.length) return;

  const values = [];
  const placeholders = detail.map((item, index) => {
    const base = index * 9;
    values.push(
      attemptId,
      userId,
      unitId,
      item.questionId,
      item.topic,
      item.difficulty,
      item.selected,
      item.correct,
      item.isCorrect
    );
    return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9})`;
  });

  await pool.query(
    `INSERT INTO question_attempt_details (
       attempt_id,
       user_id,
       unit_id,
       question_id,
       topic,
       difficulty,
       selected_answer,
       correct_answer,
       is_correct
     ) VALUES ${placeholders.join(', ')}`,
    values
  );
}

router.get('/', authorize, async (req, res, next) => {
  try {
    const units = await getUnitsWithStatus(req.user.userId);
    res.json({ units });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/visit', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const unit = await getUnitWithAccess(req.user.userId, unitId);

    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }

    if (!unit.unlocked) {
      return res.status(403).json({
        error: 'Complete the previous unit to unlock this lesson.',
        code: 'UNIT_LOCKED'
      });
    }

    const result = await pool.query(
      `INSERT INTO unit_visits (user_id, unit_id, visited_at, duration_seconds, completed)
       VALUES ($1, $2, NOW(), 0, false)
       RETURNING id, visited_at`,
      [req.user.userId, unitId]
    );

    res.json({ visit: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/visit/:visitId', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const visitId = parseInt(req.params.visitId, 10);
    const durationSeconds = Math.max(parseInt(req.body.durationSeconds, 10) || 0, 0);
    const completed = Boolean(req.body.completed);

    const result = await pool.query(
      `UPDATE unit_visits
       SET duration_seconds = GREATEST(duration_seconds, $1),
           completed = completed OR $2
       WHERE id = $3 AND unit_id = $4 AND user_id = $5
       RETURNING id, duration_seconds, completed`,
      [durationSeconds, completed, visitId, unitId, req.user.userId]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Visit record not found' });
    }

    res.json({ visit: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/review-quiz', authorize, async (req, res, next) => {
  try {
    const weakTopics = await getWeakTopicRows(req.user.userId, 3);
    const preferredTopics = weakTopics.map((item) => item.topic);

    const reviewResult = await pool.query(
      `SELECT id, question, options, hint, difficulty, topic
       FROM quiz_questions
       WHERE is_review = true
       ORDER BY id`
    );

    const prioritized = reviewResult.rows.sort((a, b) => {
      const aPriority = preferredTopics.includes(a.topic) ? 0 : 1;
      const bPriority = preferredTopics.includes(b.topic) ? 0 : 1;
      if (aPriority !== bPriority) return aPriority - bPriority;
      return a.id - b.id;
    });

    res.json({
      questions: prioritized.slice(0, 6),
      adaptiveFocus: preferredTopics
    });
  } catch (error) {
    next(error);
  }
});

router.post('/review-quiz/submit', authorize, async (req, res, next) => {
  try {
    const { answers, questionIds, durationSeconds } = req.body;
    if (!Array.isArray(answers) || !Array.isArray(questionIds) || answers.length !== questionIds.length) {
      return res.status(400).json({ error: 'Answers and questionIds must be matching arrays' });
    }

    const reviewResult = await pool.query(
      `SELECT id, unit_id, question, options, correct_index, explanation, hint, difficulty, topic
       FROM quiz_questions
       WHERE is_review = true AND id = ANY($1::int[])`,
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
        unitId: question.unit_id,
        selected,
        correct,
        isCorrect,
        explanation: question.explanation,
        hint: question.hint,
        topic: question.topic,
        difficulty: question.difficulty
      };
    });

    const percent = Math.round((score / Math.max(questions.length, 1)) * 100);
    const proficiencyBand = getProficiencyBand(percent);
    const recommendedPath = getRecommendationPath(percent);
    const passed = percent >= 70;

    const attemptInsert = await pool.query(
      `INSERT INTO quiz_attempts (
         user_id,
         unit_id,
         score,
         max_score,
         passed,
         answers,
         is_review,
         proficiency_band,
         recommended_path,
         duration_seconds
       )
       VALUES ($1, NULL, $2, $3, $4, $5, true, $6, $7, $8)
       RETURNING id`,
      [
        req.user.userId,
        score,
        questions.length,
        passed,
        JSON.stringify(detail),
        proficiencyBand,
        recommendedPath,
        Math.max(parseInt(durationSeconds, 10) || 0, 0)
      ]
    );

    await insertAttemptDetails({
      attemptId: attemptInsert.rows[0].id,
      userId: req.user.userId,
      unitId: null,
      detail
    });

    res.json({
      score,
      max_score: questions.length,
      percent,
      passed,
      detail,
      proficiencyBand,
      recommendedPath
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const unit = await getUnitWithAccess(req.user.userId, unitId);

    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }

    if (!unit.unlocked) {
      return res.status(403).json({
        error: 'Complete the previous unit to unlock this lesson.',
        code: 'UNIT_LOCKED'
      });
    }

    res.json({ unit });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/quiz', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const unit = await getUnitWithAccess(req.user.userId, unitId);

    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }

    if (!unit.unlocked) {
      return res.status(403).json({
        error: 'Complete the previous unit to unlock this lesson.',
        code: 'UNIT_LOCKED'
      });
    }

    const quizResult = await pool.query(
      `SELECT id, question, options, correct_index, explanation, hint, difficulty, topic, is_bonus
       FROM quiz_questions
       WHERE unit_id = $1 AND is_review = false
       ORDER BY id`,
      [unitId]
    );

    if (!quizResult.rows.length) {
      return res.status(404).json({ error: 'Quiz not found for this unit' });
    }

    const questions = selectQuestionsForBand(quizResult.rows, unit.proficiency_band).map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options,
      hint: question.hint,
      difficulty: question.difficulty,
      topic: question.topic,
      is_bonus: question.is_bonus
    }));

    res.json({
      questions,
      proficiencyBand: unit.proficiency_band,
      adaptiveMode:
        unit.proficiency_band === 'remedial'
          ? 'easier-questions-and-review'
          : unit.proficiency_band === 'advanced'
            ? 'bonus-challenge'
            : 'standard-progression',
      advancedChallengeUnlocked: unit.advanced_challenge_unlocked
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/quiz/submit', authorize, async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.id, 10);
    const unit = await getUnitWithAccess(req.user.userId, unitId);

    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }

    if (!unit.unlocked) {
      return res.status(403).json({
        error: 'Complete the previous unit to unlock this lesson.',
        code: 'UNIT_LOCKED'
      });
    }

    const { answers, durationSeconds } = req.body;
    if (!Array.isArray(answers)) {
      return res.status(400).json({ error: 'Answers must be an array' });
    }

    const quizResult = await pool.query(
      `SELECT id, question, options, correct_index, explanation, hint, difficulty, topic, is_bonus
       FROM quiz_questions
       WHERE unit_id = $1 AND is_review = false
       ORDER BY id`,
      [unitId]
    );

    const questions = selectQuestionsForBand(quizResult.rows, unit.proficiency_band);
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
        explanation: question.explanation,
        hint: question.hint,
        topic: question.topic,
        difficulty: question.difficulty,
        bonus: question.is_bonus
      };
    });

    const percent = Math.round((score / Math.max(questions.length, 1)) * 100);
    const proficiencyBand = getProficiencyBand(percent);
    const recommendedPath = getRecommendationPath(percent);
    const passed = percent >= 70;

    const attemptInsert = await pool.query(
      `INSERT INTO quiz_attempts (
         user_id,
         unit_id,
         score,
         max_score,
         passed,
         answers,
         is_review,
         proficiency_band,
         recommended_path,
         duration_seconds
       )
       VALUES ($1, $2, $3, $4, $5, $6, false, $7, $8, $9)
       RETURNING id`,
      [
        req.user.userId,
        unitId,
        score,
        questions.length,
        passed,
        JSON.stringify(detail),
        proficiencyBand,
        recommendedPath,
        Math.max(parseInt(durationSeconds, 10) || 0, 0)
      ]
    );

    await insertAttemptDetails({
      attemptId: attemptInsert.rows[0].id,
      userId: req.user.userId,
      unitId,
      detail
    });

    const weakTopics = [...new Set(detail.filter((item) => !item.isCorrect).map((item) => item.topic))];
    const recommendationReason = weakTopics.length
      ? `You struggled with ${weakTopics.join(', ')}. Review the highlighted theory sections and retry the easier question set.`
      : percent > 85
        ? 'You showed strong mastery. Try the advanced challenge or move to the next lesson.'
        : 'You are progressing normally. Continue with the next steps and revisit one weak concept if needed.';

    res.json({
      score,
      max_score: questions.length,
      percent,
      passed,
      detail,
      proficiencyBand,
      recommendedPath,
      recommendationReason,
      weakTopics,
      advancedChallengeUnlocked: percent > 85
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
