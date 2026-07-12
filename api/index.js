// Vercel Serverless Function Entrypoint
// Load environment variables before anything else
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./src/app');

// Export Express app for Vercel's serverless runtime
module.exports = app;
