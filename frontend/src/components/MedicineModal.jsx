import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';

const SLOT_OPTIONS = ['Morning', 'Afternoon', 'Evening', 'Night'];
const INSTRUCTION_OPTIONS = [
  'Before Breakfast',
  'After Breakfast',
  'Before Lunch',
  'After Lunch',
  'After Snacks',
  'Before Dinner',
  'After Dinner',
  'Before Bed',
  'Any Time'
];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function plusDaysStr(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function MedicineModal({ initialData, onClose, onSave }) {
  const isEditing = Boolean(initialData?._id);
  const [name, setName] = useState(initialData?.name || '');
  const [dosage, setDosage] = useState(initialData?.dosage || '');
  const [category, setCategory] = useState(initialData?.category || 'General');
  const [startDate, setStartDate] = useState(initialData?.startDate || todayStr());
  const [endDate, setEndDate] = useState(initialData?.endDate || plusDaysStr(30));
  const [stockQuantity, setStockQuantity] = useState(initialData?.stockQuantity ?? 20);
  const [lowStockThreshold, setLowStockThreshold] = useState(initialData?.lowStockThreshold ?? 7);
  const [unit, setUnit] = useState(initialData?.unit || 'tablets');
  const [reminderEnabled, setReminderEnabled] = useState(initialData?.reminderEnabled ?? true);
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [scheduleSlots, setScheduleSlots] = useState(
    initialData?.scheduleSlots?.length
      ? initialData.scheduleSlots
      : [{ time: '08:00', label: 'Morning', instruction: 'After Breakfast' }]
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const addSlot = () => {
    setScheduleSlots((prev) => [
      ...prev,
      { time: '20:00', label: 'Night', instruction: 'After Dinner' }
    ]);
  };

  const updateSlot = (idx, field, value) => {
    setScheduleSlots((prev) =>
      prev.map((slot, i) => (i === idx ? { ...slot, [field]: value } : slot))
    );
  };

  const removeSlot = (idx) => {
    if (scheduleSlots.length <= 1) return;
    setScheduleSlots((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !dosage.trim()) {
      setError('Medicine name and prescribed dosage are required.');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        dosage: dosage.trim(),
        category,
        startDate,
        endDate,
        stockQuantity: Number(stockQuantity),
        lowStockThreshold: Number(lowStockThreshold),
        unit,
        reminderEnabled,
        notes,
        scheduleSlots
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save medicine.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="card-header" style={{ marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
            {isEditing ? 'Edit Medicine' : 'Add New Medicine'}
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
              <label className="form-label">Medicine Name *</label>
              <input
                className="form-input"
                placeholder="e.g. Paracetamol 500mg"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Prescribed Dosage *</label>
              <input
                className="form-input"
                placeholder="e.g. 1 tablet (500 mg)"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>General</option>
                <option>Diabetes Care</option>
                <option>Antibiotic</option>
                <option>Heart & Cholesterol</option>
                <option>Digestive Health</option>
                <option>Supplement</option>
                <option>Allergy Relief</option>
                <option>Pain Relief</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Unit</label>
              <select
                className="form-select"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="tablets">Tablets</option>
                <option value="capsules">Capsules</option>
                <option value="softgels">Softgels</option>
                <option value="ml">ml (Syrup)</option>
                <option value="drops">Drops</option>
                <option value="puffs">Puffs</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input
                type="date"
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Available Stock Quantity</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Low-Stock Alert Threshold</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                required
              />
            </div>

            <div className="form-group full">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label className="form-label">Daily Timing Slots *</label>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addSlot}>
                  <Plus size={14} /> Add Timing
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {scheduleSlots.map((slot, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '115px 1fr 1.2fr auto',
                      gap: 8,
                      alignItems: 'center'
                    }}
                  >
                    <input
                      type="time"
                      className="form-input"
                      value={slot.time}
                      onChange={(e) => updateSlot(idx, 'time', e.target.value)}
                      required
                    />
                    <select
                      className="form-select"
                      value={slot.label}
                      onChange={(e) => updateSlot(idx, 'label', e.target.value)}
                    >
                      {SLOT_OPTIONS.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                    <select
                      className="form-select"
                      value={slot.instruction}
                      onChange={(e) => updateSlot(idx, 'instruction', e.target.value)}
                    >
                      {INSTRUCTION_OPTIONS.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-danger-soft btn-sm"
                      onClick={() => removeSlot(idx)}
                      disabled={scheduleSlots.length <= 1}
                      title="Remove timing slot"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group full">
              <label className="form-label">Doctor Notes / Instructions</label>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Optional instructions (e.g., take with a full glass of water)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                />
                Enable scheduled reminders for this medicine
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
