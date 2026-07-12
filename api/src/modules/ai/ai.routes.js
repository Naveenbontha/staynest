const express = require('express');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const cloudinary = require('cloudinary').v2;
const authMiddleware = require('../../middleware/auth');
const { chat, recommendRoom, classifyComplaint } = require('./ai.service');

const router = express.Router();

// Define uploads directory — Vercel has read-only filesystem except /tmp
const IS_VERCEL = process.env.VERCEL === '1';
const UPLOADS_DIR = IS_VERCEL
  ? path.join('/tmp', 'uploads')
  : path.join(__dirname, '../../../uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB files
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images (JPEG/PNG/WEBP) are allowed!'));
  },
});

// Configure Cloudinary if credentials are present in the environment
if (process.env.CLOUDINARY_URL) {
  cloudinary.config();
}

// Helper to upload image to S3/Cloudinary or fallback to local Express static path
async function uploadImage(file) {
  if (process.env.CLOUDINARY_URL) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'staynest_complaints',
      });
      // Delete local temporary file
      fs.unlinkSync(file.path);
      return result.secure_url;
    } catch (err) {
      console.error('Cloudinary upload failure, fallback to local path:', err);
    }
  }
  // Fallback to local server path (Express static asset)
  return `/uploads/${path.basename(file.path)}`;
}

// Rate Limiter to guard AI endpoints
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per window
  message: {
    status: 429,
    error: 'Too Many Requests',
    message: 'Rate limit exceeded. Please try again after 15 minutes.',
  },
});

// Protect all endpoints using JWT auth and rate limiting
router.use(authMiddleware);
router.use(aiLimiter);

/**
 * @openapi
 * /ai/chat:
 *   post:
 *     summary: StayNest AI Assistant Chatbot
 *     tags: [AI Tools]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *     responses:
 *       200:
 *         description: OK
 */
router.post('/chat', async (req, res, next) => {
  try {
    const result = await chat({
      message: req.body.message,
      userId: req.user ? req.user.id : null,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /ai/recommend-room:
 *   post:
 *     summary: Smart Room Recommendation Engine
 *     tags: [AI Tools]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - budget
 *               - sharingPreference
 *               - preferredFloor
 *               - acPreference
 *               - gender
 *             properties:
 *               budget:
 *                 type: number
 *               sharingPreference:
 *                 type: string
 *               preferredFloor:
 *                 type: number
 *               acPreference:
 *                 type: string
 *               gender:
 *                 type: string
 *     responses:
 *       200:
 *         description: OK
 */
router.post('/recommend-room', async (req, res, next) => {
  try {
    const result = await recommendRoom(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /ai/classify-complaint:
 *   post:
 *     summary: AI Complaint Classification with optional image
 *     tags: [AI Tools]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - description
 *             properties:
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: OK
 */
router.post('/classify-complaint', upload.single('image'), async (req, res, next) => {
  try {
    const description = req.body.description;
    if (!description) {
      return res.status(400).json({ error: 'Description is required' });
    }

    let imageUrl = null;
    if (req.file) {
      imageUrl = await uploadImage(req.file);
    }

    const prediction = await classifyComplaint({ description, imageUrl });
    res.json({
      ...prediction,
      imageUrl,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
