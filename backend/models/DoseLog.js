const mongoose = require('mongoose');

const doseLogSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    medicineId: { type: String, required: true, index: true },
    medicineName: { type: String, required: true },
    dosage: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    scheduledTime: { type: String, required: true }, // HH:mm
    slotLabel: { type: String, default: 'Morning' },
    instruction: { type: String, default: '' },
    status: { type: String, enum: ['taken', 'missed', 'snoozed'], required: true },
    takenAt: { type: String, default: null },
    note: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('DoseLog', doseLogSchema);
