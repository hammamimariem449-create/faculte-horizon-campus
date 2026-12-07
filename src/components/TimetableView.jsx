'use client';

import { Clock, MapPin, User } from 'lucide-react';

const TYPE_CLASS = {
  CM: 'badge-cm',
  TD: 'badge-td',
  TP: 'badge-tp'
};

export default function TimetableView({
  schedules,
  daysOrder,
  emptyMessage = 'Aucune séance planifiée pour le moment.',
  showFiliere = false
}) {
  const activeDays = daysOrder.filter((day) =>
    schedules.some((s) => s.day === day)
  );

  if (!schedules.length) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  return (
    <div className="timetable-grid">
      {activeDays.map((day) => {
        const daySlots = schedules.filter((s) => s.day === day);
        return (
          <div key={day} className="day-column">
            <div className="day-header">
              <h4>{day}</h4>
              <span className="badge badge-slate font-mono">
                {daySlots.length} séance{daySlots.length > 1 ? 's' : ''}
              </span>
            </div>

            {daySlots.map((slot) => (
              <div
                key={slot.id}
                className="slot-card"
                style={{ borderLeftColor: slot.courseColor || '#2563eb' }}
              >
                <div className="slot-top">
                  <span className="slot-time">
                    <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {slot.startTime} – {slot.endTime}
                  </span>
                  <span className={`badge ${TYPE_CLASS[slot.sessionType] || 'badge-cm'}`}>
                    {slot.sessionType}
                  </span>
                </div>

                <div className="slot-title">
                  <span className="font-mono" style={{ fontSize: '0.78rem', color: '#2563eb', marginRight: 6 }}>
                    {slot.courseCode}
                  </span>
                  {slot.courseTitle}
                </div>

                <div className="slot-meta">
                  <span>
                    <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                    {slot.room}
                  </span>
                  <span>
                    <User size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                    {slot.professorName}
                  </span>
                  {showFiliere && (
                    <span className="badge badge-slate">{slot.filiere}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
