import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, History, Package, Plus, RefreshCw } from 'lucide-react';
import { api } from '../api';

export default function StockPage() {
  const [medicines, setMedicines] = useState([]);
  const [stockLogs, setStockLogs] = useState([]);
  const [customAmounts, setCustomAmounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const loadStock = useCallback(async () => {
    try {
      const [medRes, logRes] = await Promise.all([api.getMedicines(), api.getStockLogs()]);
      setMedicines(medRes.medicines || []);
      setStockLogs(logRes.logs || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStock();
  }, [loadStock]);

  const handleRefill = async (medId, amount) => {
    if (!amount || Number(amount) === 0) return;
    setBusyId(medId);
    try {
      await api.refillMedicine(medId, Number(amount));
      setCustomAmounts((prev) => ({ ...prev, [medId]: '' }));
      await loadStock();
    } finally {
      setBusyId('');
    }
  };

  if (loading) {
    return <div className="card">Loading medicine stock tracker...</div>;
  }

  const lowStockList = medicines.filter((m) => m.stockQuantity <= m.lowStockThreshold);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Medicine Stock Tracking</h1>
          <p>Monitor remaining quantities, catch low-stock alerts early, and log refills.</p>
        </div>
      </div>

      {lowStockList.length > 0 && (
        <div className="alert-box alert-warning" style={{ marginBottom: 20 }}>
          <AlertTriangle size={18} />
          <span>
            <strong>{lowStockList.length} medicine(s) running low:</strong>{' '}
            {lowStockList.map((m) => `${m.name} (${m.stockQuantity} ${m.unit})`).join(', ')}
          </span>
        </div>
      )}

      <div className="cards-grid" style={{ marginBottom: 24 }}>
        {medicines.map((med) => {
          const isLow = med.stockQuantity <= med.lowStockThreshold;
          const isCritical = med.stockQuantity <= Math.max(2, Math.floor(med.lowStockThreshold / 2));
          const dailyDoses = Math.max(1, med.scheduleSlots?.length || 1);
          const daysLeft = Math.floor(med.stockQuantity / dailyDoses);
          const barMax = Math.max(med.lowStockThreshold * 3, med.stockQuantity, 30);
          const pct = Math.min(100, Math.round((med.stockQuantity / barMax) * 100));

          return (
            <div
              key={med._id}
              className="card"
              style={{
                borderColor: isCritical ? '#fca5a5' : isLow ? '#fcd34d' : 'var(--border)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.06rem' }}>{med.name}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {dailyDoses} dose{dailyDoses > 1 ? 's' : ''}/day • Alert ≤ {med.lowStockThreshold} {med.unit}
                  </div>
                </div>
                <span className={`badge ${isCritical ? 'badge-red' : isLow ? 'badge-amber' : 'badge-green'}`}>
                  {isCritical ? 'Critical' : isLow ? 'Low Stock' : 'In Stock'}
                </span>
              </div>

              <div style={{ margin: '14px 0 8px', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontSize: '1.7rem', fontWeight: 700 }}>{med.stockQuantity}</span>{' '}
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{med.unit} left</span>
                </div>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  ~{daysLeft} day{daysLeft === 1 ? '' : 's'} supply
                </span>
              </div>

              <div className="progress-track" style={{ marginBottom: 14 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${pct}%`,
                    background: isCritical ? 'var(--danger)' : isLow ? 'var(--warning)' : 'var(--success)'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={busyId === med._id}
                  onClick={() => handleRefill(med._id, 5)}
                >
                  <Plus size={13} /> 5
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={busyId === med._id}
                  onClick={() => handleRefill(med._id, 10)}
                >
                  <Plus size={13} /> 10
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={busyId === med._id}
                  onClick={() => handleRefill(med._id, 30)}
                >
                  <Plus size={13} /> 30
                </button>
                <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                  <input
                    type="number"
                    className="form-input"
                    style={{ width: 72, padding: '5px 8px', fontSize: '0.82rem' }}
                    placeholder="Qty"
                    value={customAmounts[med._id] || ''}
                    onChange={(e) =>
                      setCustomAmounts((prev) => ({ ...prev, [med._id]: e.target.value }))
                    }
                  />
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={busyId === med._id || !customAmounts[med._id]}
                    onClick={() => handleRefill(med._id, customAmounts[med._id])}
                  >
                    <RefreshCw size={13} /> Add
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stock Activity Log */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <History size={18} color="var(--primary)" />
            Recent Stock & Refill Activity
          </h2>
          <span className="badge badge-slate">
            <Package size={13} /> {stockLogs.length} Entries
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Medicine</th>
                <th>Reason</th>
                <th>Change</th>
                <th>Updated Stock</th>
              </tr>
            </thead>
            <tbody>
              {stockLogs.map((log) => (
                <tr key={log._id}>
                  <td>{new Date(log.createdAt).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 600 }}>{log.medicineName}</td>
                  <td>
                    <span className={`badge ${log.reason === 'Refill' ? 'badge-green' : log.reason === 'Dose Taken' ? 'badge-blue' : 'badge-slate'}`}>
                      {log.reason}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: log.change >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {log.change >= 0 ? `+${log.change}` : log.change}
                  </td>
                  <td>
                    {log.previousStock} → <strong>{log.newStock}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
