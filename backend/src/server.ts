import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';
import { apiRateLimiter } from './middleware/rateLimiter.middleware.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import certificateRoutes from './routes/certificate.routes.js';
import studentRoutes from './routes/student.routes.js';
import instituteRoutes from './routes/institute.routes.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use('/api', apiRateLimiter);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/institutes', instituteRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Credora API is running' });
});

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`\n🚀 Credora Backend API`);
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Frontend URL: ${config.frontendUrl}`);
  console.log(`\n✅ API endpoints:`);
  console.log(`   - POST   /api/auth/institute/signup`);
  console.log(`   - POST   /api/auth/student/signup`);
  console.log(`   - POST   /api/auth/login`);
  console.log(`   - POST   /api/auth/otp/request`);
  console.log(`   - POST   /api/auth/otp/verify`);
  console.log(`   - GET    /api/auth/me`);
  console.log(`   - POST   /api/certificates`);
  console.log(`   - GET    /api/certificates`);
  console.log(`   - GET    /api/certificates/verify/:number`);
  console.log(`   - POST   /api/students`);
  console.log(`   - GET    /api/students`);
  console.log(`   - GET    /api/institutes`);
  console.log(`\n🔒 Security enabled: Rate limiting, CORS, Helmet`);
  console.log(`\n📝 Ready to accept requests!\n`);
});

export default app;
