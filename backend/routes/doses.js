const express = require('express');
const { store } = require('../services/store');
const { authMiddleware } = require('../middleware/auth');
const { formatDateLocal } = require('../data/seedData');

const router = express.Router();
router.use(authMiddleware);

router.get('/history', async (req, res) => {
  try {
    const { medicineId, status, from, to } = req.query;
    const logs = await store.listDoseLogs(req.userId, { medicineId, status, from, to });

    const total = logs.length;
    const takenCount = logs.filter((l) => l.status === 'taken').length;
    const missedCount = logs.filter((l) => l.status === 'missed').length;
    const adherenceRate = total > 0 ? Math.round((takenCount / total) * 100) : 100;

    return res.json({
      logs,
      stats: { total, takenCount, missedCount, adherenceRate }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load medication history.' });
  }
});

router.post('/mark', async (req, res) => {
  try {
    const { medicineId, date, scheduledTime, slotLabel, instruction, status, note } = req.body;
    if (!medicineId || !scheduledTime || !['taken', 'missed', 'snoozed'].includes(status)) {
      return res.status(400).json({ message: 'medicineId, scheduledTime, and valid status are required.' });
    }

    const med = await store.findMedicine(medicineId, req.userId);
    if (!med) return res.status(404).json({ message: 'Medicine not found.' });

    const targetDate = date || formatDateLocal(new Date());
    const existingLogs = await store.listDoseLogs(req.userId, {
      medicineId: String(med._id),
      date: targetDate
    });
    const prevLog = existingLogs.find((l) => l.scheduledTime === scheduledTime);
    const prevStatus = prevLog ? prevLog.status : null;

    const log = await store.upsertDoseLog(
      {
        userId: req.userId,
        medicineId: String(med._id),
        date: targetDate,
        scheduledTime
      },
      {
        medicineName: med.name,
        dosage: med.dosage,
        slotLabel: slotLabel || 'Scheduled',
        instruction: instruction || '',
        status,
        takenAt: status === 'taken' ? new Date().toISOString() : null,
        note: note || (status === 'taken' ? 'Marked as taken' : status === 'missed' ? 'Marked as missed' : 'Snoozed')
      }
    );

    // Adjust stock accurately when transitioning to/from 'taken'
    let updatedMed = med;
    if (status === 'taken' && prevStatus !== 'taken') {
      const nextStock = Math.max(0, med.stockQuantity - 1);
      updatedMed = await store.updateMedicine(String(med._id), req.userId, {
        stockQuantity: nextStock
      });
      if (nextStock !== med.stockQuantity) {
        await store.createStockLog({
          userId: req.userId,
          medicineId: String(med._id),
          medicineName: med.name,
          change: -1,
          previousStock: med.stockQuantity,
          newStock: nextStock,
          reason: 'Dose Taken'
        });
      }
    } else if (prevStatus === 'taken' && status !== 'taken') {
      const nextStock = med.stockQuantity + 1;
      updatedMed = await store.updateMedicine(String(med._id), req.userId, {
        stockQuantity: nextStock
      });
      await store.createStockLog({
        userId: req.userId,
        medicineId: String(med._id),
        medicineName: med.name,
        change: 1,
        previousStock: med.stockQuantity,
        newStock: nextStock,
        reason: 'Manual Adjustment'
      });
    }

    return res.json({ log, medicine: updatedMed });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update dose status.', error: err.message });
  }
});

module.exports = router;
