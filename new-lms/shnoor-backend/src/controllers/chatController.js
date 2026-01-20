const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid'); // Import UUID generator

// 1. Get all chats for the logged-in user
exports.getUserChats = async (req, res) => {
  const { firebase_uid } = req.user; // Got from Auth Middleware

  try {
    const query = `
      SELECT 
        c.chat_id,
        c.created_at,
        CASE 
          WHEN s.firebase_uid = $1 THEN i.full_name 
          ELSE s.full_name 
        END as recipient_name,
        CASE 
          WHEN s.firebase_uid = $1 THEN i.firebase_uid 
          ELSE s.firebase_uid 
        END as recipient_uid,
        (
            SELECT COUNT(*)::int 
            FROM messages m 
            WHERE m.chat_id = c.chat_id 
              AND m.receiver_uid = $1 
              AND m.is_read = FALSE
        ) as unread_count,
        (
            SELECT text FROM messages m WHERE m.chat_id = c.chat_id ORDER BY m.created_at DESC LIMIT 1
        ) as last_message
      FROM chats c
      LEFT JOIN users s ON c.student_id = s.firebase_uid
      LEFT JOIN users i ON c.instructor_id = i.firebase_uid
      WHERE c.student_id = $1 OR c.instructor_id = $1
      ORDER BY c.created_at DESC
    `;

    const result = await pool.query(query, [firebase_uid]);
    res.json(result.rows);
  } catch (err) {
    console.error("Get Chats Error:", err);
    res.status(500).send("Server Error");
  }
};

// 2. Get message history
exports.getMessages = async (req, res) => {
  const { chatId } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM messages WHERE chat_id = $1 ORDER BY created_at ASC`,
      [chatId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Get Messages Error:", err);
    res.status(500).send(err.message);
  }
};

// 3. Create a new chat (Fixed ID Generation)
exports.createChat = async (req, res) => {
  const { student_id, instructor_id } = req.body;

  if (!student_id || !instructor_id) {
    return res.status(400).json({ error: "Missing participants" });
  }

  try {
    // Check if chat already exists
    const existing = await pool.query(
      "SELECT chat_id FROM chats WHERE student_id = $1 AND instructor_id = $2",
      [student_id, instructor_id]
    );

    if (existing.rows.length > 0) {
      return res.json({ chat_id: existing.rows[0].chat_id, isNew: false });
    }

    // ✅ FIX: Use UUID instead of Date.now()
    const newChatId = uuidv4(); 
    
    await pool.query(
      "INSERT INTO chats (chat_id, student_id, instructor_id) VALUES ($1, $2, $3)",
      [newChatId, student_id, instructor_id]
    );
    
    res.json({ chat_id: newChatId, isNew: true });

  } catch (err) {
    console.error("Create Chat Error:", err);
    res.status(500).send(err.message);
  }
};

// 4. Mark messages as read
exports.markRead = async (req, res) => {
  const { chat_id, user_firebase_uid } = req.body;
  try {
    await pool.query(
      "UPDATE messages SET is_read = TRUE WHERE chat_id = $1 AND receiver_uid = $2",
      [chat_id, user_firebase_uid]
    );
    res.sendStatus(200);
  } catch (err) {
    console.error("Mark Read Error:", err);
    res.status(500).send(err.message);
  }
};