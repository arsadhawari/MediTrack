const mongoose = require('mongoose');

const scheduleSlotSchema = new mongoose.Schema(
  {
    time: { type: String, required: true }, // HH:mm
    label: { type: String, required: true }, // Morning, Afternoon, Evening, Night
    instruction: { type: String, default: 'After Meal' }
  },
  { _id: false }
);

const medicineSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' },
    scheduleSlots: { type: [scheduleSlotSchema], default: [] },
    startDate: { type: String, required: true }, // YYYY-MM-DD
    endDate: { type: String, required: true }, // YYYY-MM-DD
    stockQuantity: { type: Number, required: true, min: 0 },
    lowStockThreshold: { type: Number, default: 7, min: 1 },
    unit: { type: String, default: 'tablets' },
    reminderEnabled: { type: Boolean, default: true },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medicine', medicineSchema);
