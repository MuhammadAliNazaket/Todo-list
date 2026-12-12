# Todo List

A simple todo list app with a browser based frontend and an Express backend. Tasks are saved in `backend/tasks.json`.

## Requirements

- Node.js
- npm

## Run the app

From the project root, install the backend dependencies and start the server:

```bash
cd backend
npm install
npm start
```

Open [http://localhost:5000](http://localhost:5000) in your browser. The backend serves the frontend and the task API from the same address.

## Features

- Add tasks
- Edit and delete tasks
- Clear the task list
- Persist tasks in a JSON file

## API

- `GET /api/tasks` — list tasks
- `POST /api/tasks` — add a task with `{ "text": "..." }`
- `PUT /api/tasks/:id` — update a task with `{ "text": "..." }`
- `DELETE /api/tasks/:id` — delete a task
- `DELETE /api/tasks` — delete all tasks
