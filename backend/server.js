const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const port = 8081;

app.use(cors());
app.use(express.json()); // To parse JSON bodies

// --- DATABASE CONNECTION ---
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'saran@2005',
  database: 'smart_parking',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// --- API ROUTES ---
const apiRouter = express.Router();

// Helper to check DB connection
apiRouter.get('/ping', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ message: 'Database connected successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Database connection failed', details: error.message });
  }
});

// GET /slots
apiRouter.get('/slots', async (req, res) => {
  try {
    const query = `
      SELECT ps.slot, ps.status, MAX(b.booking_time) as booking_time 
      FROM parking_slot ps 
      LEFT JOIN booking b ON ps.slot = b.slot AND b.status = 'Reserved' 
      GROUP BY ps.slot, ps.status
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /book
apiRouter.post('/book', async (req, res) => {
  // Expected body: { userId, slot }
  let { slot, userId } = req.body; 
  userId = parseInt(userId, 10);
  if (isNaN(userId)) userId = 1; 
  
  try {
    const [slotRows] = await pool.query('SELECT status FROM parking_slot WHERE slot = ?', [slot]);
    if (slotRows.length === 0) return res.status(404).json({ error: "Slot not found" });

    // Update slot status
    await pool.query('UPDATE parking_slot SET status = "Reserved" WHERE slot = ?', [slot]);
    
    // Insert into booking
    // Insert into booking(user_id, slot, booking_time, status)
    await pool.query(
      'INSERT INTO booking (user_id, slot, booking_time, status) VALUES (?, ?, NOW(), ?)', 
      [userId, slot, "Reserved"]
    );

    res.json({ success: true, message: "Slot reserved successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /confirm (Used by QR Scanner to confirm booking and occupy slot)
apiRouter.post('/confirm', async (req, res) => {
  let { slot, userId } = req.body;
  userId = parseInt(userId, 10);
  if (isNaN(userId)) userId = 1;
  
  try {
    // 1. Verify that a reservation exists for this exact user
    const [bookingRows] = await pool.query('SELECT user_id FROM booking WHERE slot = ? AND status = "Reserved" ORDER BY id DESC LIMIT 1', [slot]);
    
    if (bookingRows.length === 0 || bookingRows[0].user_id !== userId) {
      return res.json({ success: false, error: "You did not reserve this slot." });
    }

    const [slotRows] = await pool.query('SELECT status FROM parking_slot WHERE slot = ?', [slot]);
    if (slotRows.length === 0) return res.status(404).json({ error: "Slot not found" });
    
    if (slotRows[0].status === "Reserved") {
      await pool.query('UPDATE parking_slot SET status = "Occupied" WHERE slot = ?', [slot]);
      await pool.query('UPDATE booking SET status = "Occupied" WHERE slot = ? AND status = "Reserved" AND user_id = ?', [slot, userId]);
      
      res.json({ success: true, message: "Booking confirmed! Slot is now occupied." });
    } else {
      res.json({ success: false, error: "Slot is not reserved." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /leave (Frees the slot)
apiRouter.post('/leave', async (req, res) => {
  let { slot, userId } = req.body;
  userId = parseInt(userId, 10);
  if (isNaN(userId)) userId = 1;
  
  try {
    // 1. Verify that the user leaving actually occupied this slot
    const [bookingRows] = await pool.query('SELECT user_id FROM booking WHERE slot = ? AND status = "Occupied" ORDER BY id DESC LIMIT 1', [slot]);

    if (bookingRows.length === 0 || bookingRows[0].user_id !== userId) {
      return res.json({ success: false, error: "You have not occupied this slot." });
    }

    const [slotRows] = await pool.query('SELECT status FROM parking_slot WHERE slot = ?', [slot]);
    if (slotRows.length === 0) return res.status(404).json({ error: "Slot not found." });

    await pool.query('UPDATE parking_slot SET status = "Available" WHERE slot = ?', [slot]);
    // Only update the specific booking made by this user
    await pool.query('UPDATE booking SET status = "Completed" WHERE slot = ? AND status = "Occupied" AND user_id = ?', [slot, userId]);
    
    res.json({ success: true, message: "Slot vacated successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /history
apiRouter.get('/history', async (req, res) => {
  let userId = req.query.userId;
  userId = parseInt(userId, 10);
  if (isNaN(userId)) userId = null;
  try {
    let query = 'SELECT * FROM booking';
    let params = [];
    if (userId) {
      query += ' WHERE user_id = ?';
      params.push(userId);
    }
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /login
apiRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
    if (rows.length > 0) {
      const user = rows[0];
      res.json({ success: true, message: "Login successful", userId: user.id, name: user.name, role: user.role });
    } else {
      // For prototyping backwards compatibility, let admin in
      if(email === "admin@test.com" && password === "admin") {
         res.json({ success: true, message: "Login successful", userId: 1, name: 'Admin', role: 'ADMIN' });
      } else {
         res.status(401).json({ error: "Invalid credentials" });
      }
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /register
apiRouter.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email already exists" });
    }
    
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "USER")',
      [name || extractName(email), email, password]
    );
    
    res.json({ 
      success: true,
      message: "Registration successful", 
      userId: result.insertId, 
      name: name || extractName(email), 
      role: 'USER' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function extractName(email) {
   if(!email) return "User";
   return email.split('@')[0];
}

// POST /admin/updateSlot (Used by Admin Dashboard)
apiRouter.post('/admin/updateSlot', async (req, res) => {
  const { slot, status } = req.body;
  try {
    const [slotRows] = await pool.query('SELECT slot FROM parking_slot WHERE slot = ?', [slot]);
    if (slotRows.length === 0) return res.status(404).json({ error: "Slot not found" });

    await pool.query('UPDATE parking_slot SET status = ? WHERE slot = ?', [status, slot]);
    res.json({ success: true, message: `Slot ${slot} updated to ${status}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mount the API router
app.use('/SmartParking/api', apiRouter);

// Start Server
app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
  console.log(`API mounted at http://localhost:${port}/SmartParking/api`);
});
