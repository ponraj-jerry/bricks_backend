import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const defaultData = [
  {
    "id": "task-1",
    "title": "Establish Project Directories",
    "description": "Create the root directory nextjs-express-app and configure frontend and backend folders.",
    "status": "done",
    "priority": "high",
    "dueDate": "2026-06-19",
    "createdAt": "2026-06-18T10:00:00.000Z"
  },
  {
    "id": "task-2",
    "title": "Design Dashboard Architecture",
    "description": "Plan key components like Sidebar, MetricCard, KanbanBoard, and Analytics Chart for Next.js.",
    "status": "done",
    "priority": "medium",
    "dueDate": "2026-06-20",
    "createdAt": "2026-06-18T11:00:00.000Z"
  },
  {
    "id": "task-3",
    "title": "Setup Express API Server",
    "description": "Configure server.js, request logger middleware, CORS configuration, and local JSON db store.",
    "status": "in-progress",
    "priority": "high",
    "dueDate": "2026-06-21",
    "createdAt": "2026-06-18T12:00:00.000Z"
  }
];

async function readData() {
  try {
    const raw = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeData(defaultData);
      return defaultData;
    }
    console.error('Error reading JSON database, loading fallback defaults:', error);
    return defaultData;
  }
}

async function writeData(data) {
  try {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing to JSON database:', error);
  }
}

export const db = {
  getTasks: async () => {
    return await readData();
  },

  getTaskById: async (id) => {
    const tasks = await readData();
    return tasks.find(t => t.id === id);
  },

  createTask: async (taskData) => {
    const tasks = await readData();
    const newTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      status: taskData.status || 'todo',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    await writeData(tasks);
    return newTask;
  },

  updateTask: async (id, updatedFields) => {
    const tasks = await readData();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return null;

    tasks[index] = {
      ...tasks[index],
      ...updatedFields,
      id: tasks[index].id, // Prevent id modification
      createdAt: tasks[index].createdAt // Prevent creation date alteration
    };
    await writeData(tasks);
    return tasks[index];
  },

  deleteTask: async (id) => {
    const tasks = await readData();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return false;

    tasks.splice(index, 1);
    await writeData(tasks);
    return true;
  },

  getStats: async () => {
    const tasks = await readData();
    const total = tasks.length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const inReview = tasks.filter(t => t.status === 'in-review').length;
    const done = tasks.filter(t => t.status === 'done').length;

    const highPriority = tasks.filter(t => t.priority === 'high').length;
    const mediumPriority = tasks.filter(t => t.priority === 'medium').length;
    const lowPriority = tasks.filter(t => t.priority === 'low').length;

    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

    return {
      counts: {
        total,
        todo,
        inProgress,
        inReview,
        done
      },
      priorityCounts: {
        high: highPriority,
        medium: mediumPriority,
        low: lowPriority
      },
      completionRate
    };
  }
};
