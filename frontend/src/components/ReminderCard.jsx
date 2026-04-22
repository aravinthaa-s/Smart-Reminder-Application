import { Clock, CalendarDays, Edit3, Trash2, CheckCircle2, RotateCcw } from 'lucide-react';
import './ReminderCard.css';

const ReminderCard = ({ reminder, onEdit, onDelete, onToggle }) => {
  const isCompleted = reminder.status === 'completed';

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (timeStr) => {
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    return `${hour % 12 || 12}:${m} ${ampm}`;
  };

  const isToday = () => {
    const today = new Date().toISOString().split('T')[0];
    return reminder.date === today;
  };

  const isPast = () => {
    const now = new Date();
    const rDate = new Date(reminder.date + 'T' + reminder.time);
    return rDate < now && !isCompleted;
  };

  return (
    <div className={`reminder-card glass-card animate-slide ${isCompleted ? 'completed' : ''} ${isPast() ? 'overdue' : ''}`}>
      <div className="reminder-card-left">
        <button
          className={`reminder-check ${isCompleted ? 'checked' : ''}`}
          onClick={() => onToggle(reminder._id)}
          title={isCompleted ? 'Mark pending' : 'Mark complete'}
        >
          {isCompleted ? <CheckCircle2 size={22} /> : <div className="check-circle" />}
        </button>
      </div>
      <div className="reminder-card-body">
        <div className="reminder-card-header">
          <h3 className={`reminder-title ${isCompleted ? 'line-through' : ''}`}>
            {reminder.title}
          </h3>
          <span className={`badge ${isCompleted ? 'badge-completed' : 'badge-pending'}`}>
            {isCompleted ? 'Completed' : isToday() ? 'Today' : 'Pending'}
          </span>
        </div>
        {reminder.description && (
          <p className="reminder-desc">{reminder.description}</p>
        )}
        <div className="reminder-meta">
          <span className="reminder-meta-item">
            <CalendarDays size={14} />
            {formatDate(reminder.date)}
          </span>
          <span className="reminder-meta-item">
            <Clock size={14} />
            {formatTime(reminder.time)}
          </span>
          {isPast() && (
            <span className="reminder-overdue-label">Overdue</span>
          )}
        </div>
      </div>
      <div className="reminder-card-actions">
        <button className="btn btn-ghost btn-icon" onClick={() => onEdit(reminder)} title="Edit">
          <Edit3 size={16} />
        </button>
        <button className="btn btn-ghost btn-icon reminder-delete-btn" onClick={() => onDelete(reminder._id)} title="Delete">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default ReminderCard;
