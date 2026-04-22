import { useState, useEffect, useMemo, useCallback } from 'react';
import { getReminders, createReminder, updateReminder, deleteReminder, toggleReminderStatus } from '../api';
import Navbar from '../components/Navbar';
import FilterBar from '../components/FilterBar';
import ReminderCard from '../components/ReminderCard';
import ReminderForm from '../components/ReminderForm';
import CalendarView from '../components/CalendarView';
import { Plus, Bell, CalendarDays, ListTodo, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  const fetchReminders = useCallback(async () => {
    try {
      const { data } = await getReminders();
      setReminders(data.reminders);
    } catch (err) {
      toast.error('Failed to load reminders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  // Browser notification polling
  useEffect(() => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const notified = new Set();
    const interval = setInterval(() => {
      if (Notification.permission !== 'granted') return;
      const now = new Date();
      reminders.forEach((r) => {
        if (r.status === 'completed' || notified.has(r._id)) return;
        const rTime = new Date(r.date + 'T' + r.time);
        const diff = rTime - now;
        if (diff > 0 && diff <= 5 * 60 * 1000) {
          notified.add(r._id);
          new Notification('🔔 Reminder', {
            body: `${r.title} — in ${Math.round(diff / 60000)} minute(s)`,
            icon: '/vite.svg',
          });
        }
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [reminders]);

  const today = new Date().toISOString().split('T')[0];

  const counts = useMemo(() => {
    const all = reminders.length;
    const completed = reminders.filter((r) => r.status === 'completed').length;
    const pending = reminders.filter((r) => r.status === 'pending').length;
    const todayCount = reminders.filter((r) => r.date === today).length;
    const upcoming = reminders.filter((r) => r.date > today && r.status === 'pending').length;
    return { all, completed, pending, today: todayCount, upcoming };
  }, [reminders, today]);

  const filtered = useMemo(() => {
    let list = [...reminders];
    switch (filter) {
      case 'today': list = list.filter((r) => r.date === today); break;
      case 'upcoming': list = list.filter((r) => r.date > today && r.status === 'pending'); break;
      case 'completed': list = list.filter((r) => r.status === 'completed'); break;
      case 'pending': list = list.filter((r) => r.status === 'pending'); break;
      default: break;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) => r.title.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [reminders, filter, today, search]);

  const handleCreate = async (form) => {
    const { data } = await createReminder(form);
    setReminders((prev) => [...prev, data.reminder]);
    toast.success('Reminder created! 🎉');
  };

  const handleUpdate = async (form, id) => {
    const { data } = await updateReminder(id, form);
    setReminders((prev) => prev.map((r) => (r._id === id ? data.reminder : r)));
    toast.success('Reminder updated! ✅');
  };

  const handleSubmit = async (form, id) => {
    if (id) await handleUpdate(form, id);
    else await handleCreate(form);
  };

  const handleDelete = async (id) => {
    try {
      await deleteReminder(id);
      setReminders((prev) => prev.filter((r) => r._id !== id));
      toast.success('Reminder deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleToggle = async (id) => {
    try {
      const { data } = await toggleReminderStatus(id);
      setReminders((prev) => prev.map((r) => (r._id === id ? data.reminder : r)));
      toast.success(data.message);
    } catch {
      toast.error('Toggle failed');
    }
  };

  const handleEdit = (reminder) => {
    setEditing(reminder);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="dashboard-page">
      <Navbar />
      <main className="dashboard-main">
        {/* Stats bar */}
        <div className="stats-bar animate-fade">
          <div className="stat-card glass-card">
            <div className="stat-icon stat-icon-total"><ListTodo size={20} /></div>
            <div>
              <div className="stat-value">{counts.all}</div>
              <div className="stat-label">Total</div>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon stat-icon-today"><CalendarDays size={20} /></div>
            <div>
              <div className="stat-value">{counts.today}</div>
              <div className="stat-label">Today</div>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon stat-icon-upcoming"><Bell size={20} /></div>
            <div>
              <div className="stat-value">{counts.upcoming}</div>
              <div className="stat-label">Upcoming</div>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon stat-icon-done">✓</div>
            <div>
              <div className="stat-value">{counts.completed}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        </div>

        <div className="dashboard-layout">
          {/* Left — reminder list */}
          <div className="dashboard-content">
            {/* Toolbar */}
            <div className="dashboard-toolbar">
              <div className="dashboard-toolbar-left">
                <div className="search-wrap">
                  <Search size={16} className="search-icon" />
                  <input
                    id="search-reminders"
                    type="text"
                    className="form-input search-input"
                    placeholder="Search reminders..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="dashboard-toolbar-right">
                <button
                  className="btn btn-secondary btn-sm calendar-toggle"
                  onClick={() => setShowCalendar(!showCalendar)}
                >
                  <CalendarDays size={16} />
                  <span className="hide-mobile">{showCalendar ? 'Hide' : 'Calendar'}</span>
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => { setEditing(null); setFormOpen(true); }}
                >
                  <Plus size={18} /> <span className="hide-mobile">New Reminder</span>
                </button>
              </div>
            </div>

            {/* Filter bar */}
            <FilterBar activeFilter={filter} onFilterChange={setFilter} counts={counts} />

            {/* Reminder list */}
            <div className="reminder-list">
              {loading ? (
                <div className="empty-state">
                  <div className="spinner" style={{ width: 32, height: 32 }} />
                  <p className="text-secondary">Loading reminders...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="empty-state animate-fade">
                  <div className="empty-state-icon">📭</div>
                  <div className="empty-state-title">
                    {search ? 'No matches found' : 'No reminders yet'}
                  </div>
                  <p className="empty-state-text">
                    {search
                      ? 'Try a different search term'
                      : 'Click "New Reminder" to get started!'}
                  </p>
                  {!search && (
                    <button
                      className="btn btn-primary"
                      onClick={() => { setEditing(null); setFormOpen(true); }}
                    >
                      <Plus size={18} /> Create First Reminder
                    </button>
                  )}
                </div>
              ) : (
                filtered.map((r) => (
                  <ReminderCard
                    key={r._id}
                    reminder={r}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggle={handleToggle}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right — calendar sidebar */}
          {showCalendar && (
            <aside className="dashboard-sidebar animate-slide">
              <CalendarView reminders={reminders} />
            </aside>
          )}
        </div>
      </main>

      <ReminderForm
        isOpen={formOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        editingReminder={editing}
      />
    </div>
  );
};

export default Dashboard;
