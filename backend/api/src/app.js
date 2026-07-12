const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middleware/errorHandler');

// Modules import
const authRoutes = require('./modules/auth/auth.routes');
const roomsRoutes = require('./modules/rooms/rooms.routes');
const tenantsRoutes = require('./modules/tenants/tenants.routes');
const paymentsRoutes = require('./modules/payments/payments.routes');
const complaintsRoutes = require('./modules/complaints/complaints.routes');
const workersRoutes = require('./modules/workers/workers.routes');
const visitorsRoutes = require('./modules/visitors/visitors.routes');
const path = require('path');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const noticesRoutes = require('./modules/notices/notices.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const aiRoutes = require('./modules/ai/ai.routes');

const app = express();

// Serve local uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Config cors to match SecurityConfig.java
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Authorization', 'Content-Type', 'Accept'],
}));

app.use(express.json());

// API docs routes mirroring Spring Boot Swagger paths
app.get('/api/v3/api-docs', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/swagger-ui.html', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Bind API Modules with /api prefix (servlet context path)
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/tenants', tenantsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/workers', workersRoutes);
app.use('/api/visitors', visitorsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/notices', noticesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ai', aiRoutes);

// Fallback for 404 Route NotFound errors
app.use((req, res, next) => {
  const error = new Error(`Cannot find ${req.originalUrl} on this server`);
  error.statusCode = 404;
  next(error);
});

// Replicate Global Exception Handler
app.use(errorHandler);

module.exports = app;
