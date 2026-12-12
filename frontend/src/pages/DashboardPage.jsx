import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Package,
  Pill,
  Plus,
  RefreshCw,
  TrendingUp,
  Users,
  XCircle
} from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import MedicineModal from '../components/MedicineModal';

function minutesUntil(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  return Math.round((target - now) / 60000);
}

function formatCountdown(mins) {
  if (mins <= 0) return 'Due now';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `in ${m} min`;
  return `in ${h}h ${m}m`;
}

export default function DashboardPage() {
  const { user, triggerReminderAlert } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.getDashboard();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const handler = () => loadDashboard();
    window.addEventListener('meditrack:refresh', handler);
    return () => window.removeEventListener('meditrack:refresh', handler);
  }, [loadDashboard]);

  const handleMarkDose = async (item, status) => {
    setBusyKey(item.id);
    try {
      await api.markDose({
        medicineId: item.medicineId,
        date: item.date,
        scheduledTime: item.scheduledTime,
        slotLabel: item.slotLabel,
        instruction: item.instruction,
        status
      });
      await loadDashboard();
    } finally {
      setBusyKey('');
    }
  };

  const handleQuickRefill = async (medId, amount = 10) => {
    setBusyKey(medId);
    try {
      await api.refillMedicine(medId, amount);
      await loadDashboard();
    } finally {
      setBusyKey('');
    }
  };

  const handleCreateMedicine = async (payload) => {
    await api.createMedicine(payload);
    await loadDashboard();
  };

  const handleLoadSampleData = async () => {
    setBusyKey('sample');
    try {
      await api.seedSample();
      await loadDashboard();
    } finally {
      setBusyKey('');
    }
  };

  if (loading || !data) {
    return <div className="card">Loading your MediTrack dashboard...</div>;
  }

  const { summary, todaySchedule, lowStockMedicines } = data;
  const progressPct =
    summary.todayTotalDoses > 0
      ? Math.round((summary.takenToday / summary.todayTotalDoses) * 100)
      : 0;

  const pendingDoses = todaySchedule.filter((d) => d.status === 'pending');
  const nextReminder =
    pendingDoses.find((d) => minutesUntil(d.scheduledTime) >= -15) || pendingDoses[0] || null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.name?.split(' ')[0]}</h1>
          <p>Today&apos;s medicine schedule, upcoming reminders, and stock status at a glance.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {summary.totalMedicines === 0 && (
            <button
              className="btn btn-secondary"
              disabled={busyKey === 'sample'}
              onClick={handleLoadSampleData}
            >
              <RefreshCw size={16} />
              {busyKey === 'sample' ? 'Loading...' : 'Load Sample Data'}
            </button>
          )}
          {nextReminder && (
            <button
              className="btn btn-secondary"
              onClick={() => triggerReminderAlert(nextReminder)}
            >
              <Bell size={16} />
              Test Reminder Alert
            </button>
          )}
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            Add Medicine
          </button>
        </div>
      </div>

      {/* Upcoming Reminder Hero */}
      {nextReminder ? (
        <div className="reminder-hero">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Bell size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.9 }}>
                Next Upcoming Dose • {formatCountdown(minutesUntil(nextReminder.scheduledTime))}
              </div>
              <div style={{ fontSize: '1.22rem', fontWeight: 700 }}>
                {nextReminder.medicineName} ({nextReminder.dosage})
              </div>
              <div style={{ fontSize: '0.88rem', opacity: 0.9 }}>
                Scheduled at <strong>{nextReminder.scheduledTime}</strong> • {nextReminder.slotLabel} ({nextReminder.instruction})
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="btn"
              style={{ background: '#ffffff', color: '#0f766e' }}
              disabled={busyKey === nextReminder.id}
              onClick={() => handleMarkDose(nextReminder, 'taken')}
            >
              <CheckCircle2 size={16} />
              Mark Taken Now
            </button>
          </div>
        </div>
      ) : (
        <div className="alert-box alert-info" style={{ marginBottom: 20 }}>
          <CheckCircle2 size={18} />
          <span>All scheduled doses for today have been logged! Great job staying consistent.</span>
        </div>
      )}

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Today&apos;s Progress</div>
            <div className="stat-value">
              {summary.takenToday}/{summary.todayTotalDoses}
            </div>
            <div className="stat-sub">{summary.pendingToday} doses remaining today</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <CalendarCheck size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Active Medicines</div>
            <div className="stat-value">{summary.totalMedicines}</div>
            <div className="stat-sub">{summary.activeReminders} with reminders ON</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <Pill size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Low Stock Alerts</div>
            <div className="stat-value" style={{ color: summary.lowStockCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {summary.lowStockCount}
            </div>
            <div className="stat-sub">Medicines needing refill soon</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <AlertTriangle size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Adherence Rate</div>
            <div className="stat-value">{summary.overallAdherence}%</div>
            <div className="stat-sub">Based on medication history</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <TrendingUp size={21} />
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="two-col-grid">
        {/* Today's Schedule */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Clock size={18} color="var(--primary)" />
              Today&apos;s Medicine Schedule
            </h2>
            <span className="badge badge-teal">{progressPct}% Complete</span>
          </div>

          <div className="progress-track" style={{ marginBottom: 16 }}>
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%`, background: 'var(--primary)' }}
            />
          </div>

          {todaySchedule.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No medicines scheduled for today.</p>
          ) : (
            <div className="schedule-list">
              {todaySchedule.map((item) => {
                const isLow = item.stockQuantity <= item.lowStockThreshold;
                return (
                  <div key={item.id} className={`schedule-item ${item.status}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <div className="time-pill">{item.scheduledTime}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span>{item.medicineName}</span>
                          <span className="badge badge-slate">{item.slotLabel}</span>
                          {isLow && <span className="badge badge-amber">Stock: {item.stockQuantity}</span>}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {item.dosage} • {item.instruction}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      {item.status === 'taken' ? (
                        <>
                          <span className="badge badge-green">
                            <CheckCircle2 size={13} /> Taken
                          </span>
                          <button
                            className="btn btn-secondary btn-sm"
                            disabled={busyKey === item.id}
                            onClick={() => handleMarkDose(item, 'missed')}
                            title="Undo / mark missed"
                          >
                            Undo
                          </button>
                        </>
                      ) : item.status === 'missed' ? (
                        <>
                          <span className="badge badge-red">
                            <XCircle size={13} /> Missed
                          </span>
                          <button
                            className="btn btn-success-soft btn-sm"
                            disabled={busyKey === item.id}
                            onClick={() => handleMarkDose(item, 'taken')}
                          >
                            Mark Taken
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="btn btn-primary btn-sm"
                            disabled={busyKey === item.id}
                            onClick={() => handleMarkDose(item, 'taken')}
                          >
                            <CheckCircle2 size={14} /> Taken
                          </button>
                          <button
                            className="btn btn-danger-soft btn-sm"
                            disabled={busyKey === item.id}
                            onClick={() => handleMarkDose(item, 'missed')}
                          >
                            Missed
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Low Stock Alerts & Quick Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Package size={18} color="var(--warning)" />
                Low-Stock Alerts
              </h2>
              <Link to="/stock" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)' }}>
                Manage All →
              </Link>
            </div>

            {lowStockMedicines.length === 0 ? (
              <div className="alert-box alert-info">
                All medicines have healthy stock levels right now.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {lowStockMedicines.map((med) => (
                  <div
                    key={med._id}
                    style={{
                      padding: 13,
                      borderRadius: 12,
                      border: '1px solid #fde68a',
                      background: '#fffbeb',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{med.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#92400e' }}>
                        Only <strong>{med.stockQuantity} {med.unit}</strong> left (alert ≤ {med.lowStockThreshold})
                      </div>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={busyKey === med._id}
                      onClick={() => handleQuickRefill(med._id, 10)}
                    >
                      <RefreshCw size={13} /> +10
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Quick Medicine Summary</h2>
              <Link to="/medicines" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)' }}>
                View All →
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.medicines.slice(0, 4).map((med) => (
                <div
                  key={med._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: 'var(--surface-muted)',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{med.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {med.scheduleSlots.map((s) => `${s.time} (${s.label})`).join(' • ')}
                    </div>
                  </div>
                  <span className={`badge ${med.stockQuantity <= med.lowStockThreshold ? 'badge-red' : 'badge-teal'}`}>
                    {med.stockQuantity} {med.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Users size={18} color="var(--primary)" />
                Care Patients ({summary.totalPatients || 0})
              </h2>
              <Link to="/patients" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)' }}>
                View All →
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(data.patients || []).slice(0, 4).map((pat) => (
                <div
                  key={pat._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: 'var(--surface-muted)',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                      {pat.name} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({pat.relation})</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {pat.condition}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      pat.status === 'Needs Attention'
                        ? 'badge-red'
                        : pat.status === 'Stable'
                        ? 'badge-green'
                        : 'badge-teal'
                    }`}
                  >
                    {pat.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <MedicineModal
          onClose={() => setShowAddModal(false)}
          onSave={handleCreateMedicine}
        />
      )}
    </div>
  );
}
