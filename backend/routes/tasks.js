const express = require('express');
const { pool } = require('../db');

const router = express.Router();

const ALLOWED_PRIORITIES = ['High', 'Medium', 'Low'];
const ALLOWED_STATUSES = ['Pending', 'Completed'];

/**
 * Validates and parses a positive integer route ID.
 */
function parseTaskId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

/**
 * Validates task fields for creation or update.
 * Returns { error } if invalid, or { data } with normalized values.
 */
function validateTaskPayload(body, { isUpdate = false } = {}) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  const dueDate = body.due_date ? String(body.due_date).trim() : null;
  const priority = body.priority || 'Medium';
  const status = body.status || 'Pending';

  if (!isUpdate || body.title !== undefined) {
    if (!title) {
      return { error: 'Task title is required.' };
    }
    if (title.length > 255) {
      return { error: 'Task title must be 255 characters or fewer.' };
    }
  }

  if (body.priority !== undefined && !ALLOWED_PRIORITIES.includes(priority)) {
    return { error: 'Priority must be High, Medium, or Low.' };
  }

  if (body.status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    return { error: 'Status must be Pending or Completed.' };
  }

  if (dueDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return { error: 'Due date must be in YYYY-MM-DD format.' };
  }

  return {
    data: {
      title,
      description,
      due_date: dueDate,
      priority,
      status,
    },
  };
}

// GET /api/tasks - Fetch all tasks ordered by newest first
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date, priority, status, created_at
       FROM tasks
       ORDER BY created_at DESC, id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/:id - Fetch a single task by ID
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseTaskId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    const result = await pool.query(
      `SELECT id, title, description, TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date, priority, status, created_at
       FROM tasks
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks - Create a new task
router.post('/', async (req, res, next) => {
  try {
    const { error, data } = validateTaskPayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const result = await pool.query(
      `INSERT INTO tasks (title, description, due_date, priority, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, description, TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date, priority, status, created_at`,
      [data.title, data.description, data.due_date, data.priority, data.status]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/tasks/:id - Update an existing task
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseTaskId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    // Fetch existing task so partial updates (like toggling status) work cleanly
    const existingResult = await pool.query(
      `SELECT id, title, description, TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date, priority, status
       FROM tasks
       WHERE id = $1`,
      [id]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const existing = existingResult.rows[0];
    const mergedPayload = {
      title: req.body.title !== undefined ? req.body.title : existing.title,
      description:
        req.body.description !== undefined
          ? req.body.description
          : existing.description,
      due_date:
        req.body.due_date !== undefined ? req.body.due_date : existing.due_date,
      priority:
        req.body.priority !== undefined ? req.body.priority : existing.priority,
      status: req.body.status !== undefined ? req.body.status : existing.status,
    };

    const { error, data } = validateTaskPayload(mergedPayload, { isUpdate: true });
    if (error) {
      return res.status(400).json({ error });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, due_date = $3, priority = $4, status = $5
       WHERE id = $6
       RETURNING id, title, description, TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date, priority, status, created_at`,
      [data.title, data.description, data.due_date, data.priority, data.status, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseTaskId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({ message: 'Task deleted successfully.', id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
