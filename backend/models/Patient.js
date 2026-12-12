const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    patientCode: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
    bloodGroup: { type: String, default: 'O+' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    relation: { type: String, default: 'Self' },
    condition: { type: String, required: true, trim: true },
    allergies: { type: [String], default: [] },
    assignedMedicines: { type: [String], default: [] },
    doctorName: { type: String, default: '' },
    lastVisitDate: { type: String, default: '' },
    nextCheckupDate: { type: String, default: '' },
    adherenceRate: { type: Number, default: 90, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['Active', 'Needs Attention', 'Stable'],
      default: 'Active'
    },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
