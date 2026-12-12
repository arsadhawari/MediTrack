const express = require('express');
const { store } = require('../services/store');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const patients = await store.listPatients(req.userId);
    return res.json({ patients });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load patients.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      name,
      age,
      gender,
      bloodGroup,
      phone,
      email,
      relation,
      condition,
      allergies,
      assignedMedicines,
      doctorName,
      lastVisitDate,
      nextCheckupDate,
      adherenceRate,
      status,
      notes
    } = req.body;

    if (!name || !condition) {
      return res.status(400).json({ message: 'Patient name and medical condition are required.' });
    }

    const existing = await store.listPatients(req.userId);
    const patientCode = `PT-${1001 + existing.length}`;

    const patient = await store.createPatient({
      userId: req.userId,
      patientCode,
      name: name.trim(),
      age: Number(age) || 30,
      gender: gender || 'Male',
      bloodGroup: bloodGroup || 'O+',
      phone: phone || '',
      email: email || '',
      relation: relation || 'Family Member',
      condition: condition.trim(),
      allergies: Array.isArray(allergies)
        ? allergies
        : String(allergies || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      assignedMedicines: Array.isArray(assignedMedicines)
        ? assignedMedicines
        : String(assignedMedicines || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      doctorName: doctorName || '',
      lastVisitDate: lastVisitDate || '',
      nextCheckupDate: nextCheckupDate || '',
      adherenceRate: Number(adherenceRate ?? 90),
      status: status || 'Active',
      notes: notes || ''
    });

    return res.status(201).json({ patient });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add patient.', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existing = await store.findPatient(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ message: 'Patient not found.' });

    const allowed = [
      'name',
      'age',
      'gender',
      'bloodGroup',
      'phone',
      'email',
      'relation',
      'condition',
      'allergies',
      'assignedMedicines',
      'doctorName',
      'lastVisitDate',
      'nextCheckupDate',
      'adherenceRate',
      'status',
      'notes'
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (typeof updates.allergies === 'string') {
      updates.allergies = updates.allergies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (typeof updates.assignedMedicines === 'string') {
      updates.assignedMedicines = updates.assignedMedicines
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (updates.age !== undefined) updates.age = Number(updates.age);
    if (updates.adherenceRate !== undefined) updates.adherenceRate = Number(updates.adherenceRate);

    const updated = await store.updatePatient(req.params.id, req.userId, updates);
    return res.json({ patient: updated });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update patient.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await store.deletePatient(req.params.id, req.userId);
    if (!deleted) return res.status(404).json({ message: 'Patient not found.' });
    return res.json({ message: 'Patient removed successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete patient.' });
  }
});

module.exports = router;
