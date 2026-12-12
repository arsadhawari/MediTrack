const express = require('express');
const { store, ensureSeeded, seedForExistingUser } = require('../services/store');
const { authMiddleware } = require('../middleware/auth');
const { formatDateLocal } = require('../data/seedData');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const todayStr = formatDateLocal(new Date());
    let medicines = await store.listMedicines(req.userId);
    if (
      medicines.length === 0 &&
      ['arshad@gmail.com', 'ayesha@gmail.com', 'imran@gmail.com'].includes(req.userEmail)
    ) {
      await ensureSeeded();
      medicines = await store.listMedicines(req.userId);
    }
    const todayLogs = await store.listDoseLogs(req.userId, { date: todayStr });
    const allLogs = await store.listDoseLogs(req.userId);
    const patients = await store.listPatients(req.userId);

    const logMap = new Map();
    for (const log of todayLogs) {
      logMap.set(`${log.medicineId}__${log.scheduledTime}`, log);
    }

    const todaySchedule = [];
    for (const med of medicines) {
      if (todayStr < med.startDate || todayStr > med.endDate) continue;
      for (const slot of med.scheduleSlots || []) {
        const key = `${String(med._id)}__${slot.time}`;
        const existingLog = logMap.get(key);
        todaySchedule.push({
          id: key,
          medicineId: String(med._id),
          medicineName: med.name,
          dosage: med.dosage,
          category: med.category,
          unit: med.unit,
          stockQuantity: med.stockQuantity,
          lowStockThreshold: med.lowStockThreshold,
          reminderEnabled: med.reminderEnabled,
          date: todayStr,
          scheduledTime: slot.time,
          slotLabel: slot.label,
          instruction: slot.instruction,
          status: existingLog ? existingLog.status : 'pending',
          takenAt: existingLog ? existingLog.takenAt : null
        });
      }
    }

    todaySchedule.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

    const lowStockMedicines = medicines.filter(
      (m) => m.stockQuantity <= m.lowStockThreshold
    );

    const takenToday = todaySchedule.filter((d) => d.status === 'taken').length;
    const missedToday = todaySchedule.filter((d) => d.status === 'missed').length;
    const pendingToday = todaySchedule.filter((d) => d.status === 'pending').length;

    const totalHistorical = allLogs.length;
    const totalTaken = allLogs.filter((l) => l.status === 'taken').length;
    const overallAdherence =
      totalHistorical > 0 ? Math.round((totalTaken / totalHistorical) * 100) : 100;

    return res.json({
      todayDate: todayStr,
      summary: {
        totalMedicines: medicines.length,
        activeReminders: medicines.filter((m) => m.reminderEnabled).length,
        todayTotalDoses: todaySchedule.length,
        takenToday,
        missedToday,
        pendingToday,
        lowStockCount: lowStockMedicines.length,
        overallAdherence,
        totalPatients: patients.length
      },
      todaySchedule,
      lowStockMedicines,
      medicines,
      patients
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load dashboard data.' });
  }
});

router.post('/seed-sample', async (req, res) => {
  try {
    await seedForExistingUser(req.userId);
    return res.json({ message: 'Sample medicines, reminders, stock, history, and patients loaded.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load sample data.' });
  }
});

module.exports = router;
