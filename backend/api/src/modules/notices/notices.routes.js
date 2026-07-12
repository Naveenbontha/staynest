const express = require('express');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { noticeRequestValidator } = require('./notices.validator');
const {
  getAllNotices,
  getNoticeById,
  createNotice,
  updateNotice,
  deleteNotice,
} = require('./notices.service');

const router = express.Router();

router.use(authMiddleware);

/**
 * @openapi
 * /notices:
 *   get:
 *     summary: Get list of notices
 *     tags: [Notices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: category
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
    const { category, page, size, sortBy, direction } = req.query;
    const result = await getAllNotices(
      category,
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
 * /notices/{id}:
 *   get:
 *     summary: Get notice details by ID
 *     tags: [Notices]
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
    const result = await getNoticeById(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /notices:
 *   post:
 *     summary: Post new notice announcement
 *     tags: [Notices]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *               - category
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(noticeRequestValidator), async (req, res, next) => {
  try {
    const result = await createNotice(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /notices/{id}:
 *   put:
 *     summary: Update notice announcement details
 *     tags: [Notices]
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
router.put('/:id', validate(noticeRequestValidator), async (req, res, next) => {
  try {
    const result = await updateNotice(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /notices/{id}:
 *   delete:
 *     summary: Remove notice announcement from dashboard feed
 *     tags: [Notices]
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
    await deleteNotice(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
