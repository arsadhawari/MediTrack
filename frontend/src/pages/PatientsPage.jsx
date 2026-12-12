import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Edit2,
  HeartPulse,
  Phone,
  Pill,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  TrendingUp,
  Users
} from 'lucide-react';
import { api } from '../api';
import PatientModal from '../components/PatientModal';

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  const loadPatients = useCallback(async () => {
    try {
      const res = await api.getPatients();
      setPatients(res.patients || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const handleSave = async (payload) => {
    if (editingPatient) {
      await api.updatePatient(editingPatient._id, payload);
    } else {
      await api.createPatient(payload);
    }
    setEditingPatient(null);
    await loadPatients();
  };

  const handleDelete = async (patient) => {
    if (!window.confirm(`Remove patient record for "${patient.name}"?`)) return;
    await api.deletePatient(patient._id);
    await loadPatients();
  };

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      p.condition.toLowerCase().includes(q) ||
      (p.patientCode || '').toLowerCase().includes(q) ||
      (p.doctorName || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const needsAttentionCount = patients.filter((p) => p.status === 'Needs Attention').length;
  const activeCount = patients.filter((p) => p.status === 'Active').length;
  const avgAdherence =
    patients.length > 0
      ? Math.round(patients.reduce((acc, p) => acc + (p.adherenceRate || 0), 0) / patients.length)
      : 0;

  const statusBadgeClass = (status) => {
    if (status === 'Needs Attention') return 'badge-red';
    if (status === 'Stable') return 'badge-green';
    return 'badge-teal';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patients Directory</h1>
          <p>Manage patient health profiles, medical conditions, allergies, checkups, and assigned medicines.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingPatient(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Add Patient
        </button>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Patients</div>
            <div className="stat-value">{patients.length}</div>
            <div className="stat-sub">Registered care profiles</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <Users size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Active Monitoring</div>
            <div className="stat-value">{activeCount}</div>
            <div className="stat-sub">Ongoing daily prescriptions</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <HeartPulse size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Needs Attention</div>
            <div className="stat-value" style={{ color: needsAttentionCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {needsAttentionCount}
            </div>
            <div className="stat-sub">Follow-ups or refills due</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <AlertCircle size={21} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Avg. Adherence</div>
            <div className="stat-value">{avgAdherence}%</div>
            <div className="stat-sub">Across all patient profiles</div>
          </div>
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <TrendingUp size={21} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: 14 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Search patient name, code (PT-1001), condition, or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 180 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Needs Attention">Needs Attention</option>
            <option value="Stable">Stable</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading patient records...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          No patients found matching your search.
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map((p) => (
            <div key={p._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span className="badge badge-slate">{p.patientCode}</span>
                    <span className="badge badge-blue">{p.relation}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.12rem' }}>{p.name}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {p.age} yrs • {p.gender} • Blood: <strong>{p.bloodGroup}</strong>
                  </div>
                </div>
                <span className={`badge ${statusBadgeClass(p.status)}`}>{p.status}</span>
              </div>

              <div
                style={{
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: 'var(--surface-muted)',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Condition
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.condition}</div>
              </div>

              {p.assignedMedicines?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Pill size={13} /> ASSIGNED MEDICINES
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {p.assignedMedicines.map((medName, idx) => (
                      <span key={idx} className="badge badge-teal">
                        {medName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {p.allergies?.length > 0 && (
                <div style={{ fontSize: '0.82rem', color: '#991b1b' }}>
                  <strong>Allergies:</strong> {p.allergies.join(', ')}
                </div>
              )}

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 5 }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Medication Adherence</span>
                  <strong>{p.adherenceRate}%</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${p.adherenceRate}%`,
                      background:
                        p.adherenceRate >= 85
                          ? 'var(--success)'
                          : p.adherenceRate >= 75
                          ? 'var(--warning)'
                          : 'var(--danger)'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gap: 4, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {p.doctorName && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Stethoscope size={13} /> {p.doctorName}
                  </span>
                )}
                {p.phone && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Phone size={13} /> {p.phone}
                  </span>
                )}
                {p.nextCheckupDate && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={13} /> Next Checkup: <strong>{p.nextCheckupDate}</strong>
                  </span>
                )}
              </div>

              {p.notes && (
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.notes}</p>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setEditingPatient(p);
                    setModalOpen(true);
                  }}
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => handleDelete(p)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <PatientModal
          initialData={editingPatient}
          onClose={() => {
            setModalOpen(false);
            setEditingPatient(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
