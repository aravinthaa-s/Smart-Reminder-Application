import { useState, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarView.css';

const CalendarView = ({ reminders }) => {
  const [value, setValue] = useState(new Date());

  const reminderDates = useMemo(() => {
    const set = new Set();
    reminders.forEach((r) => {
      if (r.status !== 'completed') {
        set.add(r.date);
      }
    });
    return set;
  }, [reminders]);

  const tileClassName = ({ date, view }) => {
    if (view !== 'month') return '';
    const dateStr = date.toISOString().split('T')[0];
    return reminderDates.has(dateStr) ? 'has-reminder' : '';
  };

  const selectedDateStr = value.toISOString().split('T')[0];
  const dayReminders = reminders.filter((r) => r.date === selectedDateStr);

  return (
    <div className="calendar-view glass-card">
      <h3 className="calendar-heading">📅 Calendar</h3>
      <Calendar
        value={value}
        onChange={setValue}
        tileClassName={tileClassName}
      />
      {dayReminders.length > 0 && (
        <div className="calendar-day-list">
          <h4 className="calendar-day-title">
            {value.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </h4>
          {dayReminders.map((r) => (
            <div key={r._id} className={`calendar-day-item ${r.status}`}>
              <span className="calendar-dot" />
              <span className="truncate">{r.title}</span>
              <span className="text-xs text-muted">{r.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CalendarView;
