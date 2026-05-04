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

    const totalUnits = stats.rows.length;
    const completedUnits = stats.rows.filter((row) => row.passed).length;
    const averageScore = stats.rows.reduce((sum, row) => sum + parseFloat(row.best_score || 0), 0) / Math.max(totalUnits, 1);

    const recommendations = stats.rows.reduce((list, row) => {
      const best = parseInt(row.best_score, 10) || 0;
      if (best < 70) {
        list.push({
          type: 'review',
          unitId: row.id,
          title: row.title,
          message: 'Χαμηλό score. Προτείνεται επανάληψη και σημειώσεις.'
        });
      } else if (best >= 85 && row.sequence < totalUnits) {
        list.push({
          type: 'unlock',
          unitId: row.id + 1,
          title: `Ξεκλείδωσε την επόμενη ενότητα`,
          message: `Καλό αποτέλεσμα στην ενότητα ${row.title}. Μετάβασε στην επόμενη.`
        });
      }
      return list;
    }, []);

    const summary = {
      totalUnits,
      completedUnits,
      averageScore: Math.round(averageScore),
      completionRate: Math.round((completedUnits / Math.max(totalUnits, 1)) * 100)
    };

    res.json({ stats: stats.rows, summary, recommendations });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
