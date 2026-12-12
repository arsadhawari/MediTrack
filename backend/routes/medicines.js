const express = require('express');
const { store } = require('../services/store');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const medicines = await store.listMedicines(req.userId);
    return res.json({ medicines });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch medicines.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      name,
      dosage,
      category,
      scheduleSlots,
      startDate,
      endDate,
      stockQuantity,
      lowStockThreshold,
      unit,
      reminderEnabled,
      notes
    } = req.body;

    if (!name || !dosage || !startDate || !endDate) {
      return res.status(400).json({
        message: 'Medicine name, dosage, start date, and end date are required.'
      });
    }
    if (!Array.isArray(scheduleSlots) || scheduleSlots.length === 0) {
      return res.status(400).json({ message: 'At least one schedule timing slot is required.' });
    }

    const qty = Math.max(0, Number(stockQuantity ?? 0));
    const med = await store.createMedicine({
      userId: req.userId,
      name: name.trim(),
      dosage: dosage.trim(),
      category: category || 'General',
      scheduleSlots,
      startDate,
      endDate,
      stockQuantity: qty,
      lowStockThreshold: Math.max(1, Number(lowStockThreshold ?? 7)),
      unit: unit || 'tablets',
      reminderEnabled: reminderEnabled !== false,
      notes: notes || ''
    });

    if (qty > 0) {
      await store.createStockLog({
        userId: req.userId,
        medicineId: String(med._id),
        medicineName: med.name,
        change: qty,
        previousStock: 0,
        newStock: qty,
        reason: 'Initial Stock'
      });
    }

    return res.status(201).json({ medicine: med });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add medicine.', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existing = await store.findMedicine(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ message: 'Medicine not found.' });

    const allowed = [
      'name',
      'dosage',
      'category',
      'scheduleSlots',
      'startDate',
      'endDate',
      'stockQuantity',
      'lowStockThreshold',
      'unit',
      'reminderEnabled',
      'notes'
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (updates.stockQuantity !== undefined) {
      const nextQty = Math.max(0, Number(updates.stockQuantity));
      updates.stockQuantity = nextQty;
      if (nextQty !== existing.stockQuantity) {
        await store.createStockLog({
          userId: req.userId,
          medicineId: String(existing._id),
          medicineName: updates.name || existing.name,
          change: nextQty - existing.stockQuantity,
          previousStock: existing.stockQuantity,
          newStock: nextQty,
          reason: nextQty > existing.stockQuantity ? 'Refill' : 'Manual Adjustment'
        });
      }
    }

    const updated = await store.updateMedicine(req.params.id, req.userId, updates);
    return res.json({ medicine: updated });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update medicine.' });
  }
});

router.post('/:id/refill', async (req, res) => {
  try {
    const existing = await store.findMedicine(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ message: 'Medicine not found.' });

    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount === 0) {
      return res.status(400).json({ message: 'Provide a non-zero quantity change.' });
    }

    const nextStock = Math.max(0, existing.stockQuantity + amount);
    const updated = await store.updateMedicine(req.params.id, req.userId, {
      stockQuantity: nextStock
    });

    await store.createStockLog({
      userId: req.userId,
      medicineId: String(existing._id),
      medicineName: existing.name,
      change: nextStock - existing.stockQuantity,
      previousStock: existing.stockQuantity,
      newStock: nextStock,
      reason: amount > 0 ? 'Refill' : 'Manual Adjustment'
    });

    return res.json({ medicine: updated });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update stock.' });
  }
});

router.get('/stock-logs', async (req, res) => {
  try {
    const logs = await store.listStockLogs(req.userId);
    return res.json({ logs });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch stock logs.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await store.deleteMedicine(req.params.id, req.userId);
    if (!deleted) return res.status(404).json({ message: 'Medicine not found.' });
    return res.json({ message: 'Medicine deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete medicine.' });
  }
});

module.exports = router;
