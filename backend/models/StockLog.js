const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    medicineId: { type: String, required: true },
    medicineName: { type: String, required: true },
    change: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    reason: { type: String, required: true } // 'Refill', 'Dose Taken', 'Manual Adjustment', 'Initial Stock'
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockLog', stockLogSchema);
