import React, { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff, Calendar, Edit2, Pill, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../api';
import MedicineModal from '../components/MedicineModal';

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);

  const loadMedicines = useCallback(async () => {
    try {
      const res = await api.getMedicines();
      setMedicines(res.medicines || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMedicines();
  }, [loadMedicines]);

  const handleSave = async (payload) => {
    if (editingMed) {
      await api.updateMedicine(editingMed._id, payload);
    } else {
      await api.createMedicine(payload);
    }
    setEditingMed(null);
    await loadMedicines();
  };

  const handleDelete = async (med) => {
    if (!window.confirm(`Delete "${med.name}" from your medicines?`)) return;
    await api.deleteMedicine(med._id);
    await loadMedicines();
  };

  const toggleReminder = async (med) => {
    await api.updateMedicine(med._id, { reminderEnabled: !med.reminderEnabled });
    await loadMedicines();
  };

  const categories = ['All', ...new Set(medicines.map((m) => m.category))];
  const filtered = medicines.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.dosage.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Medicine Management</h1>
          <p>Add, edit, or delete your medicines, prescribed dosages, and daily schedules.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingMed(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Add New Medicine
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: 14 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Search medicine name or dosage..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 180 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading medicines...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <Pill size={34} color="var(--text-muted)" />
          <p style={{ color: 'var(--text-muted)' }}>No medicines match your current search.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map((med) => {
            const isLow = med.stockQuantity <= med.lowStockThreshold;
            return (
              <div key={med._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <span className="badge badge-teal" style={{ marginBottom: 6 }}>
                      {med.category}
                    </span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{med.name}</h3>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{med.dosage}</div>
                  </div>
                  <button
                    className={`btn btn-sm ${med.reminderEnabled ? 'btn-success-soft' : 'btn-secondary'}`}
                    onClick={() => toggleReminder(med)}
                    title="Toggle reminder"
                  >
                    {med.reminderEnabled ? <Bell size={14} /> : <BellOff size={14} />}
                    {med.reminderEnabled ? 'ON' : 'Paused'}
                  </button>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
                    SCHEDULED TIMINGS
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {med.scheduleSlots.map((slot, i) => (
                      <span key={i} className="badge badge-blue">
                        {slot.time} • {slot.label} ({slot.instruction})
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: 'var(--surface-muted)',
                    fontSize: '0.82rem'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                    <Calendar size={14} />
                    {med.startDate} → {med.endDate}
                  </span>
                  <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
                    {med.stockQuantity} {med.unit}
                  </span>
                </div>

                {med.notes && (
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>{med.notes}</p>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setEditingMed(med);
                      setModalOpen(true);
                    }}
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <button
                    className="btn btn-danger-soft btn-sm"
                    onClick={() => handleDelete(med)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <MedicineModal
          initialData={editingMed}
          onClose={() => {
            setModalOpen(false);
            setEditingMed(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
