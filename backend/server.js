import 'dotenv/config'; // MUST stay first: loads .env before any other file reads process.env
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import translateRoutes from './routes/translateRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { testDBConnection } from './config/db.js';
import roomBookingRoutes from './routes/roomBookingRoutes.js';
import foodRoutes from './routes/foodRoutes.js';
// ...

// These route files exist in your project (app.js imports them) but this server never mounted them.
// Enable ONE at a time (remove the //), restart, and check the terminal for errors:
// import foodRoutes from './routes/foodRoutes.js';
// import reservationRoutes from './routes/reservationRoutes.js';
// import dashboardRoutes from './routes/dashboardRoutes.js';

const app = express();

// Needed behind Render / Vercel proxies so each visitor gets the right IP (rate limiting)
app.set('trust proxy', 1);

// Test MySQL Connection on startup
testDBConnection();

// CORS Configuration
// CLIENT_URL in .env can hold your live frontend address (comma separated for several),
// e.g. CLIENT_URL=https://your-project.vercel.app
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_URL || '')
    .split(',')
    .map((url) => url.trim().replace(/\/$/, ''))
    .filter(Boolean)
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/', (req, res) => {
  res.send('RestoApp MySQL API server is running smoothly...');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/translate', translateRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/room-bookings', roomBookingRoutes);
 app.use('/api/foods', foodRoutes);
// app.use('/api/reservations', reservationRoutes);
// app.use('/api/admin', dashboardRoutes);

// Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 MySQL Server running on port ${PORT}`);
});