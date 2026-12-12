import React, { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, CheckCircle2, Clock, Volume2 } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function RemindersPage() {
  const { triggerReminderAlert } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifStatus, setNotifStatus] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const loadData = useCallback(async () => {
    try {
      const res = await api.getDashboard();
      setDashboard(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const handler = () => loadData();
    window.addEventListener('meditrack:refresh', handler);
    return () => window.removeEventListener('meditrack:refresh', handler);
  }, [loadData]);

  const requestBrowserNotifications = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
  };

  const toggleMedicineReminder = async (med) => {
    await api.updateMedicine(med._id, { reminderEnabled: !med.reminderEnabled });
    await loadData();
  };

  if (loading || !dashboard) {
    return <div className="card">Loading reminder schedules...</div>;
  }

  const { todaySchedule, medicines } = dashboard;
  const activeReminders = todaySchedule.filter((item) => item.reminderEnabled);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reminder System</h1>
          <p>Manage daily reminder notifications, trigger alerts, and pause or resume medicine reminders.</p>
        </div>
        {notifStatus !== 'granted' && notifStatus !== 'unsupported' && (
          <button className="btn btn-primary" onClick={requestBrowserNotifications}>
            <BellRing size={16} />
            Enable Browser Notifications
          </button>
        )}
        {notifStatus === 'granted' && (
          <span className="badge badge-green" style={{ padding: '8px 14px' }}>
            <BellRing size={15} /> Browser Notifications Enabled
          </span>
        )}
      </div>

      <div className="two-col-grid">
        {/* Daily Reminder Timeline */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Clock size={18} color="var(--primary)" />
              Today&apos;s Scheduled Reminders ({activeReminders.length} Active)
            </h2>
          </div>

          {activeReminders.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No active reminders scheduled for today.</p>
          ) : (
            <div className="schedule-list">
              {activeReminders.map((slot) => (
                <div key={slot.id} className={`schedule-item ${slot.status}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="time-pill">{slot.scheduledTime}</div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{slot.medicineName}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {slot.dosage} • {slot.slotLabel} • {slot.instruction}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {slot.status === 'taken' ? (
                      <span className="badge badge-green">
                        <CheckCircle2 size={13} /> Completed
                      </span>
                    ) : (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => triggerReminderAlert(slot)}
                      >
                        <Volume2 size={14} /> Trigger Alert
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Toggle Reminders Per Medicine */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Bell size={18} color="var(--primary)" />
              Medicine Reminder Controls
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {medicines.map((med) => (
              <div
                key={med._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: med.reminderEnabled ? 'var(--surface)' : 'var(--surface-muted)'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.93rem' }}>{med.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {med.scheduleSlots.map((s) => s.time).join(', ')}
                  </div>
                </div>
                <button
                  className={`btn btn-sm ${med.reminderEnabled ? 'btn-success-soft' : 'btn-secondary'}`}
                  onClick={() => toggleMedicineReminder(med)}
                >
                  {med.reminderEnabled ? <Bell size={14} /> : <BellOff size={14} />}
                  {med.reminderEnabled ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
