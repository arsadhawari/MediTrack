import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Filter, TrendingUp, XCircle } from 'lucide-react';
import { api } from '../api';

export default function HistoryPage() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, takenCount: 0, missedCount: 0, adherenceRate: 100 });
  const [medicines, setMedicines] = useState([]);
  const [filters, setFilters] = useState({ medicineId: '', status: '', from: '', to: '' });
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const [histRes, medRes] = await Promise.all([
        api.getHistory(filters),
        api.getMedicines()
      ]);
      setLogs(histRes.logs || []);
      setStats(histRes.stats || { total: 0, takenCount: 0, missedCount: 0, adherenceRate: 100 });
      setMedicines(medRes.medicines || []);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Group logs by date
  const groupedByDate = logs.reduce((acc, log) => {
    if (!acc[log.date]) acc[log.date] = [];
    acc[log.date].push(log);
    return acc;
  }, {});

  const dates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Medication History</h1>
          <p>Review past medicine schedules and track taken vs. missed doses over time.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Adherence Rate</div>
            <div className="stat-value" style={{ color: 'var(--primary)' }}>
              {stats.adherenceRate}%
            </div>
            <div className="stat-sub">Filtered history score</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <TrendingUp size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Doses Taken</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              {stats.takenCount}
            </div>
            <div className="stat-sub">Marked as completed</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <CheckCircle2 size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Doses Missed</div>
            <div className="stat-value" style={{ color: 'var(--danger)' }}>
              {stats.missedCount}
            </div>
            <div className="stat-sub">Missed scheduled doses</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <XCircle size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Total Logged</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-sub">Recorded schedule entries</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <Calendar size={21} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.88rem' }}>
            <Filter size={15} /> Filters:
          </span>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 190 }}
            value={filters.medicineId}
            onChange={(e) => setFilters((p) => ({ ...p, medicineId: e.target.value }))}
          >
            <option value="">All Medicines</option>
            {medicines.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 140 }}
            value={filters.status}
            onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
          >
            <option value="">All Statuses</option>
            <option value="taken">Taken</option>
            <option value="missed">Missed</option>
          </select>

          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={filters.from}
            onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value }))}
            title="From date"
          />

          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={filters.to}
            onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value }))}
            title="To date"
          />

          {(filters.medicineId || filters.status || filters.from || filters.to) && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setFilters({ medicineId: '', status: '', from: '', to: '' })}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="card">Loading medication history...</div>
      ) : dates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
          No medication records match these filters.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {dates.map((dateStr) => {
            const entries = groupedByDate[dateStr];
            const taken = entries.filter((e) => e.status === 'taken').length;
            return (
              <div key={dateStr} className="card">
                <div className="card-header">
                  <h3 className="card-title" style={{ fontSize: '0.98rem' }}>
                    <Calendar size={16} color="var(--primary)" />
                    {dateStr}
                  </h3>
                  <span className="badge badge-teal">
                    {taken}/{entries.length} Taken
                  </span>
                </div>

                <div className="schedule-list">
                  {entries.map((entry) => (
                    <div key={entry._id} className={`schedule-item ${entry.status}`}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="time-pill">{entry.scheduledTime}</div>
                        <div>
                          <div style={{ fontWeight: 700 }}>{entry.medicineName}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {entry.dosage} • {entry.slotLabel}
                            {entry.instruction ? ` • ${entry.instruction}` : ''}
                          </div>
                        </div>
                      </div>
                      <span className={`badge ${entry.status === 'taken' ? 'badge-green' : 'badge-red'}`}>
                        {entry.status === 'taken' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                        {entry.status === 'taken' ? 'Taken' : 'Missed'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
