const express = require('express');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { complaintRequestValidator } = require('./complaints.validator');
const {
  getAllComplaints,
  getComplaintById,
  createComplaint,
  updateComplaint,
  deleteComplaint,
} = require('./complaints.service');

const router = express.Router();

router.use(authMiddleware);

/**
 * @openapi
 * /complaints:
 *   get:
 *     summary: Get list of complaint tickets
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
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
    const { status, page, size, sortBy, direction } = req.query;
    const result = await getAllComplaints(
      status,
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
 * /complaints/{id}:
 *   get:
 *     summary: Get complaint details by ID
 *     tags: [Complaints]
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
    const result = await getComplaintById(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /complaints:
 *   post:
 *     summary: Submit new repair complaint ticket
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category
 *               - tenantEmail
 *               - roomNumber
 *               - priority
 *               - description
 *             properties:
 *               category:
 *                 type: string
 *               tenantEmail:
 *                 type: string
 *               roomNumber:
 *                 type: string
 *               priority:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(complaintRequestValidator), async (req, res, next) => {
  try {
    const result = await createComplaint(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /complaints/{id}:
 *   put:
 *     summary: Assign workers / update ticket status
 *     tags: [Complaints]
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
router.put('/:id', validate(complaintRequestValidator), async (req, res, next) => {
  try {
    const result = await updateComplaint(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /complaints/{id}:
 *   delete:
 *     summary: Remove ticket from archives
 *     tags: [Complaints]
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
    await deleteComplaint(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
