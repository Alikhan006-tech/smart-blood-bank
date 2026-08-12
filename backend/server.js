const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

dotenv.config();

const app = express();
// const corsOptions = {
//   origin: 'http://localhost:5173', // your frontend URL
//   credentials: true,              // allow cookies/headers
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization']
// };
// app.use(cors(corsOptions));
// // Handle preflight requests for all routes
// app.options('*', cors(corsOptions));
// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Test route
app.get('/api', (req, res) => {
  res.json({ message: 'API is running' });
});

// Routes will be added here
// app.use('/api/auth', require('./routes/authRoutes'));
// Routes
app.use('/api/auth', require('./routes/authRoutes'));
// ... after auth routes

app.use('/api/donors', require('./routes/donorRoutes'));
app.use('/api/hospitals', require('./routes/hospitalRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/requests/donor', require('./routes/donorRequestRoutes'));
app.use('/api', require('./routes/matchRoutes'));
// ... rest


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const pool = require('./config/db');

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error', err.stack);
  } else {
    console.log('Database connected:', res.rows[0]);
  }
});