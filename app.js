const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'devops',
};

let db;

async function connectWithRetry(retries = 10, delay = 3000) {
  for (let i = 0; i < retries; i++) {
    try {
      db = await mysql.createConnection(dbConfig);
      console.log('Connected to MySQL successfully');

      await db.execute(`
        CREATE TABLE IF NOT EXISTS todos (
          id          INT AUTO_INCREMENT PRIMARY KEY,
          task        VARCHAR(255) NOT NULL,
          completed   BOOLEAN DEFAULT FALSE,
          created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('Todos table is ready');
      return;
    } catch (err) {
      console.log(`Waiting for MySQL... attempt (${i + 1}/${retries})`);
      await new Promise(res => setTimeout(res, delay));
    }
  }
  throw new Error('Could not connect to MySQL after multiple attempts');
}

app.get('/api/todos', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM todos ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/todos', async (req, res) => {
  const { task } = req.body;
  if (!task || !task.trim()) {
    return res.status(400).json({ error: 'Task field is required' });
  }
  try {
    const [result] = await db.execute('INSERT INTO todos (task) VALUES (?)', [task.trim()]);
    res.status(201).json({ id: result.insertId, task: task.trim(), completed: false });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute('UPDATE todos SET completed = NOT completed WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute('DELETE FROM todos WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;

connectWithRetry()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(console.error);