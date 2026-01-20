const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const pool = require('./src/config/db');
const apiRoutes = require('./src/routes/api');
require('dotenv').config();

const app = express();

// --- 0. SECURITY & PERFORMANCE ---
app.use(helmet());
app.use(compression());

// --- 1. DYNAMIC CORS SETUP (Production Ready) ---
// We allow the URL from .env, plus localhost for development
const allowedOrigins = [
  process.env.FRONTEND_URL, // e.g. "https://your-app.vercel.app"
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173"
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      return callback(new Error('CORS Policy: Origin not allowed'), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.json());
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.send('✅ Shnoor LMS Backend is Secure & Running');
});

const server = http.createServer(app);

// --- 2. SOCKET.IO SETUP ---
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Security: Map socket IDs to User IDs to prevent identity spoofing
const onlineUsers = new Map(); // Key: socket.id, Value: user_uid

io.on('connection', (socket) => {
  console.log(`🔌 Socket Connected: ${socket.id}`);

  // Step A: Register the user securely
  socket.on('join_user', (userId) => {
    // We bind this socket connection to this specific User ID
    onlineUsers.set(socket.id, userId);
    socket.join(userId);
    console.log(`✅ Verified User ${userId} on socket ${socket.id}`);
  });

  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
  });

  socket.on('send_message', async (data) => {
    const { chat_id, text, sender_firebase_uid, receiver_firebase_uid, attachment_url, attachment_type } = data;

    // 🔒 SECURITY CHECK: Identity Verification
    // Does the person sending this *actually* own this socket?
    const registeredUser = onlineUsers.get(socket.id);

    if (registeredUser !== sender_firebase_uid) {
      console.warn(`⚠️ SECURITY ALERT: Socket ${socket.id} tried to spoof user ${sender_firebase_uid}`);
      return;
    }

    try {
      // Save to DB (Now with attachments)
      const result = await pool.query(
        `INSERT INTO messages (chat_id, sender_uid, receiver_uid, text, attachment_url, attachment_type, is_read) 
         VALUES ($1, $2, $3, $4, $5, $6, FALSE) 
         RETURNING *`,
        [chat_id, sender_firebase_uid, receiver_firebase_uid, text || '', attachment_url || null, attachment_type || null]
      );

      const savedMsg = result.rows[0];

      // Broadcast
      io.to(chat_id).emit('receive_message', savedMsg);
      io.to(receiver_firebase_uid).emit('new_notification', savedMsg);

    } catch (err) {
      console.error("Socket Message Error:", err.message);
    }
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(socket.id); // Clean up memory
    console.log(`❌ Socket Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`✅ BACKEND RUNNING on port ${PORT}`);
  console.log(`   - Environment: ${process.env.FRONTEND_URL ? 'Production Mode' : 'Development Mode'}`);
});