// ---------- CONFIG ----------
const API_BASE = 'http://localhost:5000/api/tasks';

// ---------- STATE ----------
let tasks = [];
let editingTaskId = null;

// ---------- DOM ----------
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskListEl = document.getElementById('taskList');
const taskCountEl = document.getElementById('taskCount');
const clearAllBtn = document.getElementById('clearAllBtn');
const errorMessageEl = document.getElementById('errorMessage');

// ---------- HELPERS ----------
function showError(msg) {
  errorMessageEl.textContent = msg;
  errorMessageEl.style.display = 'block';
  setTimeout(() => {
    errorMessageEl.style.display = 'none';
  }, 4000);
}

function updateCount() {
  const count = tasks.length;
  taskCountEl.textContent = `${count} task${count !== 1 ? 's' : ''}`;
}

// ---------- API CALLS ----------
async function fetchTasks() {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Failed to load tasks');
    tasks = await res.json();
    render();
  } catch (err) {
    showError('Could not connect to server. Is the backend running?');
    console.error(err);
  }
}

async function apiAddTask(text) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to add task');
  }
  return res.json();
}

async function apiUpdateTask(id, text) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update task');
  }
  return res.json();
}

async function apiDeleteTask(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to delete task');
  }
  return res.json();
}

async function apiClearAll() {
  const res = await fetch(API_BASE, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to clear tasks');
  }
  return res.json();
}

// ---------- ACTIONS ----------
async function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  try {
    const newTask = await apiAddTask(text);
    tasks.push(newTask);
    taskInput.value = '';
    taskInput.focus();
    if (editingTaskId) editingTaskId = null;
    render();
  } catch (err) {
    showError(err.message);
  }
}

async function saveEdit(id, newText) {
  const trimmed = newText.trim();

  // If empty, treat as delete
  if (!trimmed) {
    try {
      await apiDeleteTask(id);
      tasks = tasks.filter(t => t.id !== id);
      editingTaskId = null;
      render();
    } catch (err) {
      showError(err.message);
    }
    return;
  }

  try {
    const updated = await apiUpdateTask(id, trimmed);
    const idx = tasks.findIndex(t => t.id === id);
    if (idx !== -1) tasks[idx] = updated;
    editingTaskId = null;
    render();
  } catch (err) {
    showError(err.message);
  }
}

async function deleteTask(id) {
  try {
    await apiDeleteTask(id);
    tasks = tasks.filter(t => t.id !== id);
    if (editingTaskId === id) editingTaskId = null;
    render();
  } catch (err) {
    showError(err.message);
  }
}

async function clearAll() {
  if (tasks.length === 0) return;
  if (!confirm('Delete all tasks? This cannot be undone.')) return;

  try {
    await apiClearAll();
    tasks = [];
    editingTaskId = null;
    render();
  } catch (err) {
    showError(err.message);
  }
}

// ---------- RENDER ----------
function render() {
  if (editingTaskId && !tasks.some(t => t.id === editingTaskId)) {
    editingTaskId = null;
  }

  taskListEl.innerHTML = '';

  if (tasks.length === 0) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'empty-message';
    emptyDiv.textContent = '✨ Your list is empty. Add a task above!';
    taskListEl.appendChild(emptyDiv);
    updateCount();
    return;
  }

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item';

    if (editingTaskId === task.id) {
      li.classList.add('editing');

      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'edit-input';
      editInput.value = task.text;
      editInput.maxLength = 200;

      const saveBtn = document.createElement('button');
      saveBtn.className = 'icon-btn save-btn';
      saveBtn.innerHTML = '✓';
      saveBtn.title = 'Save';

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'icon-btn';
      cancelBtn.innerHTML = '✕';
      cancelBtn.title = 'Cancel';

      const commit = () => saveEdit(task.id, editInput.value);
      const cancel = () => { editingTaskId = null; render(); };

      saveBtn.addEventListener('click', commit);
      cancelBtn.addEventListener('click', cancel);
      editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); commit(); }
        if (e.key === 'Escape') { e.preventDefault(); cancel(); }
      });

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';
      actionsDiv.appendChild(saveBtn);
      actionsDiv.appendChild(cancelBtn);

      li.appendChild(editInput);
      li.appendChild(actionsDiv);

      setTimeout(() => {
        editInput.focus();
        editInput.setSelectionRange(editInput.value.length, editInput.value.length);
      }, 10);
    } else {
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.text;

      const editBtn = document.createElement('button');
      editBtn.className = 'icon-btn edit-btn';
      editBtn.innerHTML = '✎';
      editBtn.title = 'Edit';
      editBtn.addEventListener('click', () => {
        editingTaskId = task.id;
        render();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'icon-btn delete-btn';
      deleteBtn.innerHTML = '🗑';
      deleteBtn.title = 'Delete';
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';
      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(span);
      li.appendChild(actionsDiv);
    }

    taskListEl.appendChild(li);
  });

  updateCount();
}

// ---------- INIT ----------
function init() {
  addBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTask();
    }
  });
  clearAllBtn.addEventListener('click', clearAll);

  fetchTasks();
}

init();
