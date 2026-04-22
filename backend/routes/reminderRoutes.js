const express = require('express');
const { body } = require('express-validator');
const {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  toggleStatus,
} = require('../controllers/reminderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All reminder routes require authentication
router.use(protect);

router.get('/', getReminders);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('time').notEmpty().withMessage('Time is required'),
  ],
  createReminder
);

router.put('/:id', updateReminder);

router.delete('/:id', deleteReminder);

router.patch('/:id/toggle', toggleStatus);

module.exports = router;
