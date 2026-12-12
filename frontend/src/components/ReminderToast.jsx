import React, { useState } from 'react';
import { Bell, CheckCircle2, Clock, X } from 'lucide-react';
import { api } from '../api';

export default function ReminderToast({ reminder, onClose }) {
  const [busy, setBusy] = useState(false);

  const handleAction = async (status) => {
    setBusy(true);
    try {
      await api.markDose({
        medicineId: reminder.medicineId,
        date: reminder.date,
        scheduledTime: reminder.scheduledTime,
        slotLabel: reminder.slotLabel,
        instruction: reminder.instruction,
        status
      });
      window.dispatchEvent(new CustomEvent('meditrack:refresh'));
      onClose();
    } catch {
      setBusy(false);
    }
  };

  return (
    <div className="reminder-toast" role="alert">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Bell size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
              Medicine Reminder Due
            </div>
            <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{reminder.medicineName}</div>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          aria-label="Dismiss reminder"
        >
          <X size={18} />
        </button>
      </div>

      <div style={{ margin: '12px 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
        <strong>{reminder.dosage}</strong> • {reminder.scheduledTime} ({reminder.slotLabel})
        {reminder.instruction ? ` • ${reminder.instruction}` : ''}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
          disabled={busy}
          onClick={() => handleAction('taken')}
        >
          <CheckCircle2 size={15} />
          Mark Taken
        </button>
        <button
          className="btn btn-secondary btn-sm"
          disabled={busy}
          onClick={onClose}
        >
          <Clock size={15} />
          Snooze
        </button>
      </div>
    </div>
  );
}
