const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const TASKS_FILE = path.join(__dirname, 'tasks.json');
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

// ---------- MIDDLEWARE ----------
app.use(cors());
app.use(express.json());
app.use(express.static(FRONTEND_DIR));

// ---------- HELPERS ----------
function readTasks() {
  try {
    const data = fs.readFileSync(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading tasks file:', err.message);
    return [];
  }
}

function writeTasks(tasks) {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing tasks file:', err.message);
    return false;
  }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

// ---------- ROUTES ----------

// GET all tasks
app.get('/api/tasks', (req, res) => {
  const tasks = readTasks();
  res.json(tasks);
});

// POST a new task
app.post('/api/tasks', (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Task text is required and must be a non-empty string.' });
  }

  const tasks = readTasks();
  const newTask = {
    id: generateId(),
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);

  if (!writeTasks(tasks)) {
    return res.status(500).json({ error: 'Failed to save task.' });
  }

  res.status(201).json(newTask);
});

// PUT (update) a task by id
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { text } = req.body;

  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Task text is required and must be a non-empty string.' });
  }

  const tasks = readTasks();
  const taskIndex = tasks.findIndex(t => t.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  tasks[taskIndex].text = text.trim();
  tasks[taskIndex].updatedAt = new Date().toISOString();

  if (!writeTasks(tasks)) {
    return res.status(500).json({ error: 'Failed to update task.' });
  }

  res.json(tasks[taskIndex]);
});

// DELETE a task by id
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const tasks = readTasks();
  const filtered = tasks.filter(t => t.id !== id);

  if (filtered.length === tasks.length) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  if (!writeTasks(filtered)) {
    return res.status(500).json({ error: 'Failed to delete task.' });
  }

  res.json({ message: 'Task deleted successfully.' });
});

// DELETE all tasks
app.delete('/api/tasks', (req, res) => {
  if (!writeTasks([])) {
    return res.status(500).json({ error: 'Failed to clear tasks.' });
  }
  res.json({ message: 'All tasks deleted successfully.' });
});

// ---------- START ----------
app.listen(PORT, () => {
  console.log(`Todo app running at http://localhost:${PORT}`);
});

