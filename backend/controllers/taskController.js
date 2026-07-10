const Task = require('../models/Task');

// @desc    Get all tasks for logged-in user (supports ?status=completed|pending&priority=&search=)
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const query = { user: req.user._id };

    if (status === 'completed') query.completed = true;
    if (status === 'pending') query.completed = false;
    if (priority) query.priority = priority;
    if (search) query.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(query).sort({ completed: 1, dueDate: 1, createdAt: -1 });

    res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, reminderAt } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Task title is required' });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      priority,
      dueDate: dueDate || null,
      reminderAt: reminderAt || null,
    });

    res.status(201).json({ success: true, task });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const allowedFields = ['title', 'description', 'priority', 'dueDate', 'reminderAt', 'completed'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    // If the reminder time changed, allow it to fire again
    if (req.body.reminderAt !== undefined) {
      task.reminderSent = false;
    }

    await task.save();

    res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get tasks with reminders due now (used by the frontend polling loop)
// @route   GET /api/tasks/reminders/due
// @access  Private
exports.getDueReminders = async (req, res, next) => {
  try {
    const now = new Date();
    const tasks = await Task.find({
      user: req.user._id,
      completed: false,
      reminderAt: { $lte: now, $ne: null },
      reminderSent: false,
    });

    res.status(200).json({ success: true, tasks });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark a reminder as sent/acknowledged
// @route   PATCH /api/tasks/:id/reminder-sent
// @access  Private
exports.markReminderSent = async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { reminderSent: true },
      { new: true }
    );
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
};
