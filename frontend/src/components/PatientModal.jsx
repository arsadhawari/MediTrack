import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function PatientModal({ initialData, onClose, onSave }) {
  const isEditing = Boolean(initialData?._id);
  const [form, setForm] = useState({
    name: initialData?.name || '',
    age: initialData?.age ?? 30,
    gender: initialData?.gender || 'Male',
    bloodGroup: initialData?.bloodGroup || 'O+',
    relation: initialData?.relation || 'Family Member',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    condition: initialData?.condition || '',
    allergies: Array.isArray(initialData?.allergies) ? initialData.allergies.join(', ') : '',
    assignedMedicines: Array.isArray(initialData?.assignedMedicines)
      ? initialData.assignedMedicines.join(', ')
      : '',
    doctorName: initialData?.doctorName || '',
    lastVisitDate: initialData?.lastVisitDate || '',
    nextCheckupDate: initialData?.nextCheckupDate || '',
    adherenceRate: initialData?.adherenceRate ?? 90,
    status: initialData?.status || 'Active',
    notes: initialData?.notes || ''
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.condition.trim()) {
      setError('Patient name and medical condition are required.');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save patient.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="card-header" style={{ marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
            {isEditing ? `Edit Patient (${initialData.patientCode})` : 'Add New Patient'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="alert-box alert-error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Patient Name *</label>
              <input
                className="form-input"
                placeholder="e.g. Ayesha Khan"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Relation / Category</label>
              <input
                className="form-input"
                placeholder="e.g. Self, Mother, Father, Care Ward"
                value={form.relation}
                onChange={(e) => setForm({ ...form, relation: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Age</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select
                className="form-select"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Care Status</label>
              <select
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>Active</option>
                <option>Needs Attention</option>
                <option>Stable</option>
              </select>
            </div>

            <div className="form-group full">
              <label className="form-label">Primary Medical Condition *</label>
              <input
                className="form-input"
                placeholder="e.g. Hypertension & Cholesterol Management"
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                required
              />
            </div>

            <div className="form-group full">
              <label className="form-label">Assigned Medicines (comma-separated)</label>
              <input
                className="form-input"
                placeholder="e.g. Metformin SR 500mg, Atorvastatin 10mg"
                value={form.assignedMedicines}
                onChange={(e) => setForm({ ...form, assignedMedicines: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Allergies (comma-separated)</label>
              <input
                className="form-input"
                placeholder="e.g. Penicillin, Sulfa Drugs"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Doctor Name</label>
              <input
                className="form-input"
                placeholder="e.g. Dr. R. Sharma"
                value={form.doctorName}
                onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-input"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Adherence Rate (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="form-input"
                value={form.adherenceRate}
                onChange={(e) => setForm({ ...form, adherenceRate: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Last Visit Date</label>
              <input
                type="date"
                className="form-input"
                value={form.lastVisitDate}
                onChange={(e) => setForm({ ...form, lastVisitDate: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Next Checkup Date</label>
              <input
                type="date"
                className="form-input"
                value={form.nextCheckupDate}
                onChange={(e) => setForm({ ...form, nextCheckupDate: e.target.value })}
              />
            </div>

            <div className="form-group full">
              <label className="form-label">Clinical / Caregiver Notes</label>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Notes on dosage timing, checkups, or warnings"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Patient' : 'Add Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
