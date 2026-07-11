const express = require('express');
const authMiddleware = require('../../middleware/auth');
const { getDashboardStatistics } = require('./dashboard.service');

const router = express.Router();

router.use(authMiddleware);

/**
 * @openapi
 * /dashboard:
 *   get:
 *     summary: Get overview dashboard KPI statistics details
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', async (req, res, next) => {
  try {
    const result = await getDashboardStatistics();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /dashboard/occupancy:
 *   get:
 *     summary: Get detailed floor occupancy statistics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/occupancy', async (req, res, next) => {
  try {
    const stats = await getDashboardStatistics();
    res.json(stats.floorOccupancyChart);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /dashboard/revenue:
 *   get:
 *     summary: Get revenue timeline metrics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/revenue', async (req, res, next) => {
  try {
    const stats = await getDashboardStatistics();
    res.json(stats.revenueChart);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /dashboard/complaints:
 *   get:
 *     summary: Get complaints breakdown categories statistics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/complaints', async (req, res, next) => {
  try {
    const stats = await getDashboardStatistics();
    res.json(stats.complaintsCategoryChart);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
