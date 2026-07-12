const express = require('express');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { inventoryRequestValidator } = require('./inventory.validator');
const {
  getAllInventory,
  getInventoryByRoom,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} = require('./inventory.service');

const router = express.Router();

router.use(authMiddleware);

/**
 * @openapi
 * /inventory:
 *   get:
 *     summary: Get list of all inventory items
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', async (req, res, next) => {
  try {
    const result = await getAllInventory();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /inventory/room/{roomId}:
 *   get:
 *     summary: Get inventory items allocated to a room
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/room/:roomId', async (req, res, next) => {
  try {
    const result = await getInventoryByRoom(req.params.roomId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /inventory:
 *   post:
 *     summary: Allocate new equipment item to a room
 *     tags: [Inventory]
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
 *               - quantity
 *               - condition
 *               - roomNumber
 *             properties:
 *               name:
 *                 type: string
 *               quantity:
 *                 type: integer
 *               condition:
 *                 type: string
 *               roomNumber:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', validate(inventoryRequestValidator), async (req, res, next) => {
  try {
    const result = await addInventoryItem(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /inventory/{id}:
 *   put:
 *     summary: Update equipment quantity / condition status
 *     tags: [Inventory]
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
router.put('/:id', validate(inventoryRequestValidator), async (req, res, next) => {
  try {
    const result = await updateInventoryItem(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /inventory/{id}:
 *   delete:
 *     summary: Deallocate item from inventory database
 *     tags: [Inventory]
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
    await deleteInventoryItem(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
