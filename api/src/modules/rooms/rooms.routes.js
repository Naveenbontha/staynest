const express = require('express');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { roomRequestValidator } = require('./rooms.validator');
const {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} = require('./rooms.service');

const router = express.Router();

router.use(authMiddleware);

/**
 * @openapi
 * /rooms:
 *   get:
 *     summary: Get list of rooms
 *     tags: [Rooms]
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
    const result = await getAllRooms(
      query,
      page ? parseInt(page) : 0,
      size ? parseInt(size) : 10,
      sortBy || 'roomNumber',
      direction || 'asc'
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /rooms/{id}:
 *   get:
 *     summary: Get room by ID
 *     tags: [Rooms]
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
    const result = await getRoomById(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /rooms:
 *   post:
 *     summary: Add new room
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roomNumber
 *               - floorNumber
 *               - sharingType
 *               - capacity
 *               - rent
 *             properties:
 *               roomNumber:
 *                 type: string
 *               floorNumber:
 *                 type: integer
 *               sharingType:
 *                 type: string
 *               capacity:
 *                 type: integer
 *               rent:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(roomRequestValidator), async (req, res, next) => {
  try {
    const result = await createRoom(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /rooms/{id}:
 *   put:
 *     summary: Update room specifications
 *     tags: [Rooms]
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
router.put('/:id', validate(roomRequestValidator), async (req, res, next) => {
  try {
    const result = await updateRoom(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /rooms/{id}:
 *   delete:
 *     summary: Remove room from records
 *     tags: [Rooms]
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
    await deleteRoom(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
