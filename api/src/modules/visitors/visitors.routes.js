const express = require('express');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { visitorRequestValidator } = require('./visitors.validator');
const {
  getAllVisitors,
  getVisitorById,
  createVisitor,
  updateVisitor,
  deleteVisitor,
} = require('./visitors.service');

const router = express.Router();

router.use(authMiddleware);

/**
 * @openapi
 * /visitors:
 *   get:
 *     summary: Get list of visitors
 *     tags: [Visitors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: query
 *         in: query
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *       - name: size
 *         in: query
 *         schema:
 *           type: integer
 *       - name: sortBy
 *         in: query
 *         schema:
 *           type: string
 *       - name: direction
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', async (req, res, next) => {
  try {
    const { query, page, size, sortBy, direction } = req.query;
    const result = await getAllVisitors(
      query,
      page ? parseInt(page) : 0,
      size ? parseInt(size) : 10,
      sortBy || 'date',
      direction || 'desc'
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /visitors/{id}:
 *   get:
 *     summary: Get visitor entry details by ID
 *     tags: [Visitors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/:id', async (req, res, next) => {
  try {
    const result = await getVisitorById(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /visitors:
 *   post:
 *     summary: Register visitor pass request
 *     tags: [Visitors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - phone
 *               - purpose
 *               - roomNumber
 *               - hostTenant
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               purpose:
 *                 type: string
 *               roomNumber:
 *                 type: string
 *               hostTenant:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(visitorRequestValidator), async (req, res, next) => {
  try {
    const result = await createVisitor(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /visitors/{id}:
 *   put:
 *     summary: Update visitor details / execute entry check-in or exit check-out
 *     tags: [Visitors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: OK
 */
router.put('/:id', validate(visitorRequestValidator), async (req, res, next) => {
  try {
    const result = await updateVisitor(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /visitors/{id}:
 *   delete:
 *     summary: Delete visitor logs from database
 *     tags: [Visitors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: No Content
 */
router.delete('/:id', async (req, res, next) => {
  try {
    await deleteVisitor(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
