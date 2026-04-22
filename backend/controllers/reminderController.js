const { validationResult } = require('express-validator');
const Reminder = require('../models/Reminder');

// @desc   Get all reminders for the logged-in user
// @route  GET /api/reminders
// @access Private
const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user._id }).sort({
      date: 1,
      time: 1,
    });
    res.json({ reminders });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reminders.', error: error.message });
  }
};

// @desc   Create a new reminder
// @route  POST /api/reminders
// @access Private
const createReminder = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const { title, description, date, time } = req.body;

  try {
    const reminder = await Reminder.create({
      title,
      description,
      date,
      time,
      userId: req.user._id,
    });
    res.status(201).json({ message: 'Reminder created!', reminder });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create reminder.', error: error.message });
  }
};

// @desc   Update a reminder
// @route  PUT /api/reminders/:id
// @access Private
const updateReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, userId: req.user._id });
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' });
    }

    const { title, description, date, time, status } = req.body;

    if (title !== undefined) reminder.title = title;
    if (description !== undefined) reminder.description = description;
    if (date !== undefined) reminder.date = date;
    if (time !== undefined) reminder.time = time;
    if (status !== undefined) reminder.status = status;

    await reminder.save();
    res.json({ message: 'Reminder updated!', reminder });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update reminder.', error: error.message });
  }
};

// @desc   Delete a reminder
// @route  DELETE /api/reminders/:id
// @access Private
const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' });
    }

    res.json({ message: 'Reminder deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete reminder.', error: error.message });
  }
};

// @desc   Toggle reminder status
// @route  PATCH /api/reminders/:id/toggle
// @access Private
const toggleStatus = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, userId: req.user._id });
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' });
    }

    reminder.status = reminder.status === 'pending' ? 'completed' : 'pending';
    await reminder.save();

    res.json({ message: `Reminder marked as ${reminder.status}!`, reminder });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle status.', error: error.message });
  }
};

module.exports = { getReminders, createReminder, updateReminder, deleteReminder, toggleStatus };
