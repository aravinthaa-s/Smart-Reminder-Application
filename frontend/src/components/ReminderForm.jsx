import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const ReminderForm = ({ isOpen, onClose, onSubmit, editingReminder }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingReminder) {
      setForm({
        title: editingReminder.title || '',
        description: editingReminder.description || '',
        date: editingReminder.date || '',
        time: editingReminder.time || '',
      });
    } else {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const timeStr = now.toTimeString().slice(0, 5);
      setForm({ title: '', description: '', date: today, time: timeStr });
    }
  }, [editingReminder, isOpen]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date || !form.time) return;
    setLoading(true);
    try {
      await onSubmit(form, editingReminder?._id);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {editingReminder ? '✏️ Edit Reminder' : '🔔 New Reminder'}
          </h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="reminder-title">Title *</label>
              <input
                id="reminder-title"
                name="title"
                type="text"
                className="form-input"
                placeholder="e.g. Team meeting at 3 PM"
                value={form.title}
                onChange={handleChange}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reminder-desc">Description</label>
              <textarea
                id="reminder-desc"
                name="description"
                className="form-textarea"
                placeholder="Add some details..."
                value={form.description}
                onChange={handleChange}
                rows={3}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="reminder-date">Date *</label>
                <input
                  id="reminder-date"
                  name="date"
                  type="date"
                  className="form-input"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reminder-time">Time *</label>
                <input
                  id="reminder-time"
                  name="time"
                  type="time"
                  className="form-input"
                  value={form.time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading && <span className="spinner" />}
              {editingReminder ? 'Save Changes' : 'Add Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReminderForm;
