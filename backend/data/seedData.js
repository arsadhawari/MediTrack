const bcrypt = require('bcryptjs');

function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(baseDate, offsetDays) {
  const copy = new Date(baseDate);
  copy.setDate(copy.getDate() + offsetDays);
  return copy;
}

async function buildSeedPayload() {
  const today = new Date();
  const todayStr = formatDateLocal(today);
  const userId = 'usr_arshad_001';
  const passwordHash = await bcrypt.hash('Arshad123', 10);
  const ayeshaHash = await bcrypt.hash('Ayesha123', 10);
  const imranHash = await bcrypt.hash('Imran123', 10);

  const user = {
    _id: userId,
    name: 'Arshad Khan',
    email: 'arshad@gmail.com',
    passwordHash,
    age: 26,
    bloodGroup: 'B+',
    phone: '+91 98765 43210',
    emergencyContact: 'Dr. R. Sharma (+91 98201 11223)',
    createdAt: addDays(today, -30).toISOString(),
    updatedAt: today.toISOString()
  };

  const extraUsers = [
    {
      _id: 'usr_ayesha_002',
      name: 'Ayesha Khan',
      email: 'ayesha@gmail.com',
      passwordHash: ayeshaHash,
      age: 54,
      bloodGroup: 'O+',
      phone: '+91 98112 34567',
      emergencyContact: 'Dr. Meera Nair (+91 98204 55667)',
      createdAt: addDays(today, -25).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'usr_imran_003',
      name: 'Imran Khan',
      email: 'imran@gmail.com',
      passwordHash: imranHash,
      age: 59,
      bloodGroup: 'A+',
      phone: '+91 97654 21098',
      emergencyContact: 'Dr. R. Sharma (+91 98201 11223)',
      createdAt: addDays(today, -20).toISOString(),
      updatedAt: today.toISOString()
    }
  ];

  const medicines = [
    {
      _id: 'med_pantoprazole_05',
      userId,
      name: 'Pantoprazole 40mg',
      dosage: '1 tablet (40 mg)',
      category: 'Digestive Health',
      scheduleSlots: [
        { time: '07:30', label: 'Morning', instruction: 'Before Breakfast' }
      ],
      startDate: formatDateLocal(addDays(today, -14)),
      endDate: formatDateLocal(addDays(today, 25)),
      stockQuantity: 3,
      lowStockThreshold: 10,
      unit: 'tablets',
      reminderEnabled: true,
      notes: 'Take 30 minutes before breakfast on an empty stomach.',
      createdAt: addDays(today, -14).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_metformin_01',
      userId,
      name: 'Metformin SR 500mg',
      dosage: '1 tablet (500 mg)',
      category: 'Diabetes Care',
      scheduleSlots: [
        { time: '08:00', label: 'Morning', instruction: 'After Breakfast' },
        { time: '20:30', label: 'Night', instruction: 'After Dinner' }
      ],
      startDate: formatDateLocal(addDays(today, -20)),
      endDate: formatDateLocal(addDays(today, 45)),
      stockQuantity: 28,
      lowStockThreshold: 10,
      unit: 'tablets',
      reminderEnabled: true,
      notes: 'Take with a full glass of water to support blood glucose control.',
      createdAt: addDays(today, -20).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_amoxicillin_02',
      userId,
      name: 'Amoxicillin 500mg',
      dosage: '1 capsule (500 mg)',
      category: 'Antibiotic',
      scheduleSlots: [
        { time: '09:00', label: 'Morning', instruction: 'After Breakfast' },
        { time: '14:00', label: 'Afternoon', instruction: 'After Lunch' },
        { time: '21:30', label: 'Night', instruction: 'Before Bed' }
      ],
      startDate: formatDateLocal(addDays(today, -6)),
      endDate: formatDateLocal(addDays(today, 8)),
      stockQuantity: 5,
      lowStockThreshold: 8,
      unit: 'capsules',
      reminderEnabled: true,
      notes: 'Complete the full prescribed antibiotic course even if feeling better.',
      createdAt: addDays(today, -6).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_amlodipine_07',
      userId,
      name: 'Amlodipine 5mg',
      dosage: '1 tablet (5 mg)',
      category: 'Heart & Cholesterol',
      scheduleSlots: [
        { time: '09:30', label: 'Morning', instruction: 'After Breakfast' }
      ],
      startDate: formatDateLocal(addDays(today, -30)),
      endDate: formatDateLocal(addDays(today, 60)),
      stockQuantity: 22,
      lowStockThreshold: 7,
      unit: 'tablets',
      reminderEnabled: true,
      notes: 'Helps maintain healthy blood pressure levels throughout the day.',
      createdAt: addDays(today, -30).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_vitamind3_03',
      userId,
      name: 'Vitamin D3 60K',
      dosage: '1 softgel (60,000 IU)',
      category: 'Supplement',
      scheduleSlots: [
        { time: '13:30', label: 'Afternoon', instruction: 'After Lunch' }
      ],
      startDate: formatDateLocal(addDays(today, -14)),
      endDate: formatDateLocal(addDays(today, 45)),
      stockQuantity: 4,
      lowStockThreshold: 5,
      unit: 'softgels',
      reminderEnabled: true,
      notes: 'Take after your main afternoon meal for best absorption.',
      createdAt: addDays(today, -14).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_calcium_08',
      userId,
      name: 'Calcium + Zinc Forte',
      dosage: '1 tablet (500 mg)',
      category: 'Supplement',
      scheduleSlots: [
        { time: '14:30', label: 'Afternoon', instruction: 'After Lunch' }
      ],
      startDate: formatDateLocal(addDays(today, -12)),
      endDate: formatDateLocal(addDays(today, 35)),
      stockQuantity: 19,
      lowStockThreshold: 6,
      unit: 'tablets',
      reminderEnabled: true,
      notes: 'Supports bone strength and immunity.',
      createdAt: addDays(today, -12).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_azithromycin_09',
      userId,
      name: 'Omega-3 Fish Oil 1000mg',
      dosage: '1 softgel (1000 mg)',
      category: 'Heart & Cholesterol',
      scheduleSlots: [
        { time: '17:00', label: 'Evening', instruction: 'After Snacks' }
      ],
      startDate: formatDateLocal(addDays(today, -18)),
      endDate: formatDateLocal(addDays(today, 42)),
      stockQuantity: 2,
      lowStockThreshold: 6,
      unit: 'softgels',
      reminderEnabled: true,
      notes: 'Critical low stock! Supports cardiovascular and joint health.',
      createdAt: addDays(today, -18).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_cetirizine_06',
      userId,
      name: 'Cetirizine 10mg',
      dosage: '1 tablet (10 mg)',
      category: 'Allergy Relief',
      scheduleSlots: [
        { time: '18:30', label: 'Evening', instruction: 'After Snacks' }
      ],
      startDate: formatDateLocal(addDays(today, -7)),
      endDate: formatDateLocal(addDays(today, 20)),
      stockQuantity: 16,
      lowStockThreshold: 5,
      unit: 'tablets',
      reminderEnabled: false,
      notes: 'Paused reminder unless seasonal allergy symptoms flare up.',
      createdAt: addDays(today, -7).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_atorvastatin_04',
      userId,
      name: 'Atorvastatin 10mg',
      dosage: '1 tablet (10 mg)',
      category: 'Heart & Cholesterol',
      scheduleSlots: [
        { time: '22:00', label: 'Night', instruction: 'Before Bed' }
      ],
      startDate: formatDateLocal(addDays(today, -30)),
      endDate: formatDateLocal(addDays(today, 60)),
      stockQuantity: 24,
      lowStockThreshold: 7,
      unit: 'tablets',
      reminderEnabled: true,
      notes: 'Take once nightly at the same time.',
      createdAt: addDays(today, -30).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'med_melatonin_10',
      userId,
      name: 'Magnesium Glycinate 200mg',
      dosage: '1 capsule (200 mg)',
      category: 'General',
      scheduleSlots: [
        { time: '23:30', label: 'Night', instruction: 'Before Bed' }
      ],
      startDate: formatDateLocal(addDays(today, -10)),
      endDate: formatDateLocal(addDays(today, 30)),
      stockQuantity: 14,
      lowStockThreshold: 5,
      unit: 'capsules',
      reminderEnabled: true,
      notes: 'Supports restful sleep and muscle recovery.',
      createdAt: addDays(today, -10).toISOString(),
      updatedAt: today.toISOString()
    }
  ];

  // Build 14 days of realistic medication history + partial today
  const doseLogs = [];
  let logSeq = 1;

  for (let dayOffset = -13; dayOffset <= 0; dayOffset++) {
    const targetDate = addDays(today, dayOffset);
    const dateStr = formatDateLocal(targetDate);

    for (const med of medicines) {
      if (dateStr < med.startDate || dateStr > med.endDate) continue;

      for (const slot of med.scheduleSlots) {
        if (dayOffset === 0) {
          // On today: mark early morning doses (07:30, 08:00, 09:00) as taken
          // and mark 09:30 as missed so dashboard shows taken + missed + plenty of pending doses!
          if (slot.time <= '09:00') {
            doseLogs.push({
              _id: `log_${String(logSeq++).padStart(4, '0')}`,
              userId,
              medicineId: med._id,
              medicineName: med.name,
              dosage: med.dosage,
              date: dateStr,
              scheduledTime: slot.time,
              slotLabel: slot.label,
              instruction: slot.instruction,
              status: 'taken',
              takenAt: `${dateStr}T${slot.time}:05.000Z`,
              note: 'Taken on schedule',
              createdAt: today.toISOString(),
              updatedAt: today.toISOString()
            });
          } else if (slot.time === '09:30') {
            doseLogs.push({
              _id: `log_${String(logSeq++).padStart(4, '0')}`,
              userId,
              medicineId: med._id,
              medicineName: med.name,
              dosage: med.dosage,
              date: dateStr,
              scheduledTime: slot.time,
              slotLabel: slot.label,
              instruction: slot.instruction,
              status: 'missed',
              takenAt: null,
              note: 'Missed morning reminder',
              createdAt: today.toISOString(),
              updatedAt: today.toISOString()
            });
          }
          continue;
        }

        const hash = (Math.abs(dayOffset) * 7 + logSeq * 3) % 9;
        const isMissed = hash === 0;
        doseLogs.push({
          _id: `log_${String(logSeq++).padStart(4, '0')}`,
          userId,
          medicineId: med._id,
          medicineName: med.name,
          dosage: med.dosage,
          date: dateStr,
          scheduledTime: slot.time,
          slotLabel: slot.label,
          instruction: slot.instruction,
          status: isMissed ? 'missed' : 'taken',
          takenAt: isMissed ? null : `${dateStr}T${slot.time}:04.000Z`,
          note: isMissed ? 'Missed scheduled reminder' : 'Marked as taken',
          createdAt: targetDate.toISOString(),
          updatedAt: targetDate.toISOString()
        });
      }
    }
  }

  const stockLogs = [
    {
      _id: 'stk_001',
      userId,
      medicineId: 'med_metformin_01',
      medicineName: 'Metformin SR 500mg',
      change: 30,
      previousStock: 0,
      newStock: 30,
      reason: 'Initial Stock',
      createdAt: addDays(today, -20).toISOString(),
      updatedAt: addDays(today, -20).toISOString()
    },
    {
      _id: 'stk_002',
      userId,
      medicineId: 'med_metformin_01',
      medicineName: 'Metformin SR 500mg',
      change: 15,
      previousStock: 15,
      newStock: 30,
      reason: 'Refill',
      createdAt: addDays(today, -4).toISOString(),
      updatedAt: addDays(today, -4).toISOString()
    },
    {
      _id: 'stk_003',
      userId,
      medicineId: 'med_amoxicillin_02',
      medicineName: 'Amoxicillin 500mg',
      change: 15,
      previousStock: 0,
      newStock: 15,
      reason: 'Initial Stock',
      createdAt: addDays(today, -6).toISOString(),
      updatedAt: addDays(today, -6).toISOString()
    },
    {
      _id: 'stk_004',
      userId,
      medicineId: 'med_pantoprazole_05',
      medicineName: 'Pantoprazole 40mg',
      change: 14,
      previousStock: 0,
      newStock: 14,
      reason: 'Initial Stock',
      createdAt: addDays(today, -14).toISOString(),
      updatedAt: addDays(today, -14).toISOString()
    },
    {
      _id: 'stk_005',
      userId,
      medicineId: 'med_atorvastatin_04',
      medicineName: 'Atorvastatin 10mg',
      change: 30,
      previousStock: 4,
      newStock: 34,
      reason: 'Refill',
      createdAt: addDays(today, -10).toISOString(),
      updatedAt: addDays(today, -10).toISOString()
    },
    {
      _id: 'stk_006',
      userId,
      medicineId: 'med_amlodipine_07',
      medicineName: 'Amlodipine 5mg',
      change: 30,
      previousStock: 0,
      newStock: 30,
      reason: 'Initial Stock',
      createdAt: addDays(today, -30).toISOString(),
      updatedAt: addDays(today, -30).toISOString()
    },
    {
      _id: 'stk_007',
      userId,
      medicineId: 'med_calcium_08',
      medicineName: 'Calcium + Zinc Forte',
      change: 25,
      previousStock: 0,
      newStock: 25,
      reason: 'Initial Stock',
      createdAt: addDays(today, -12).toISOString(),
      updatedAt: addDays(today, -12).toISOString()
    },
    {
      _id: 'stk_008',
      userId,
      medicineId: 'med_azithromycin_09',
      medicineName: 'Omega-3 Fish Oil 1000mg',
      change: 20,
      previousStock: 0,
      newStock: 20,
      reason: 'Initial Stock',
      createdAt: addDays(today, -18).toISOString(),
      updatedAt: addDays(today, -18).toISOString()
    },
    {
      _id: 'stk_009',
      userId,
      medicineId: 'med_pantoprazole_05',
      medicineName: 'Pantoprazole 40mg',
      change: -1,
      previousStock: 4,
      newStock: 3,
      reason: 'Dose Taken',
      createdAt: `${todayStr}T07:30:05.000Z`,
      updatedAt: `${todayStr}T07:30:05.000Z`
    },
    {
      _id: 'stk_010',
      userId,
      medicineId: 'med_metformin_01',
      medicineName: 'Metformin SR 500mg',
      change: -1,
      previousStock: 29,
      newStock: 28,
      reason: 'Dose Taken',
      createdAt: `${todayStr}T08:00:05.000Z`,
      updatedAt: `${todayStr}T08:00:05.000Z`
    },
    {
      _id: 'stk_011',
      userId,
      medicineId: 'med_amoxicillin_02',
      medicineName: 'Amoxicillin 500mg',
      change: -1,
      previousStock: 6,
      newStock: 5,
      reason: 'Dose Taken',
      createdAt: `${todayStr}T09:00:05.000Z`,
      updatedAt: `${todayStr}T09:00:05.000Z`
    }
  ];

  const patients = [
    {
      _id: 'pat_001',
      userId,
      patientCode: 'PT-1001',
      name: 'Arshad Khan',
      age: 26,
      gender: 'Male',
      bloodGroup: 'B+',
      phone: '+91 98765 43210',
      email: 'arshad@gmail.com',
      relation: 'Self',
      condition: 'Type 2 Diabetes & Preventive Care',
      allergies: ['Sulfa Drugs'],
      assignedMedicines: ['Metformin SR 500mg', 'Vitamin D3 60K', 'Pantoprazole 40mg'],
      doctorName: 'Dr. R. Sharma',
      lastVisitDate: formatDateLocal(addDays(today, -12)),
      nextCheckupDate: formatDateLocal(addDays(today, 18)),
      adherenceRate: 92,
      status: 'Active',
      notes: 'Fasting glucose stable; continue morning and night Metformin schedule.',
      createdAt: addDays(today, -25).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_002',
      userId,
      patientCode: 'PT-1002',
      name: 'Ayesha Khan',
      age: 54,
      gender: 'Female',
      bloodGroup: 'O+',
      phone: '+91 98112 34567',
      email: 'ayesha.k@example.com',
      relation: 'Mother',
      condition: 'Hypertension & Cholesterol Management',
      allergies: ['Penicillin'],
      assignedMedicines: ['Atorvastatin 10mg', 'Amlodipine 5mg'],
      doctorName: 'Dr. Meera Nair',
      lastVisitDate: formatDateLocal(addDays(today, -8)),
      nextCheckupDate: formatDateLocal(addDays(today, 7)),
      adherenceRate: 88,
      status: 'Active',
      notes: 'Monitor blood pressure every evening before bedtime medication.',
      createdAt: addDays(today, -20).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_003',
      userId,
      patientCode: 'PT-1003',
      name: 'Imran Khan',
      age: 59,
      gender: 'Male',
      bloodGroup: 'A+',
      phone: '+91 97654 21098',
      email: 'imran.k@example.com',
      relation: 'Father',
      condition: 'Post-Infection Recovery & Acid Reflux',
      allergies: ['None Known'],
      assignedMedicines: ['Amoxicillin 500mg', 'Pantoprazole 40mg'],
      doctorName: 'Dr. R. Sharma',
      lastVisitDate: formatDateLocal(addDays(today, -5)),
      nextCheckupDate: formatDateLocal(addDays(today, 3)),
      adherenceRate: 76,
      status: 'Needs Attention',
      notes: 'Amoxicillin stock running low (5 capsules left). Refill reminder needed.',
      createdAt: addDays(today, -15).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_004',
      userId,
      patientCode: 'PT-1004',
      name: 'Zoya Siddiqui',
      age: 29,
      gender: 'Female',
      bloodGroup: 'AB+',
      phone: '+91 99203 44556',
      email: 'zoya.s@example.com',
      relation: 'Sister',
      condition: 'Seasonal Allergic Rhinitis',
      allergies: ['Dust Mites', 'Pollen'],
      assignedMedicines: ['Cetirizine 10mg', 'Vitamin D3 60K'],
      doctorName: 'Dr. K. Deshmukh',
      lastVisitDate: formatDateLocal(addDays(today, -21)),
      nextCheckupDate: formatDateLocal(addDays(today, 25)),
      adherenceRate: 95,
      status: 'Stable',
      notes: 'Symptoms well controlled; evening Cetirizine taken only when needed.',
      createdAt: addDays(today, -18).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_005',
      userId,
      patientCode: 'PT-1005',
      name: 'Rohan Verma',
      age: 42,
      gender: 'Male',
      bloodGroup: 'O-',
      phone: '+91 98330 77889',
      email: 'rohan.v@example.com',
      relation: 'Care Ward',
      condition: 'Vitamin D Deficiency & Joint Pain',
      allergies: ['Ibuprofen'],
      assignedMedicines: ['Vitamin D3 60K', 'Calcium + Zinc Forte'],
      doctorName: 'Dr. Ananya Gupta',
      lastVisitDate: formatDateLocal(addDays(today, -14)),
      nextCheckupDate: formatDateLocal(addDays(today, 14)),
      adherenceRate: 84,
      status: 'Active',
      notes: 'Afternoon softgel after lunch; avoid NSAIDs due to Ibuprofen sensitivity.',
      createdAt: addDays(today, -14).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_006',
      userId,
      patientCode: 'PT-1006',
      name: 'Fatima Begum',
      age: 71,
      gender: 'Female',
      bloodGroup: 'B-',
      phone: '+91 98450 66112',
      email: 'fatima.b@example.com',
      relation: 'Grandmother',
      condition: 'Cardiac Care & Blood Sugar Monitoring',
      allergies: ['Aspirin'],
      assignedMedicines: ['Atorvastatin 10mg', 'Metformin SR 500mg'],
      doctorName: 'Dr. Meera Nair',
      lastVisitDate: formatDateLocal(addDays(today, -3)),
      nextCheckupDate: formatDateLocal(addDays(today, 4)),
      adherenceRate: 79,
      status: 'Needs Attention',
      notes: 'Needs evening caregiver check-in to avoid missed bedtime doses.',
      createdAt: addDays(today, -10).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_007',
      userId,
      patientCode: 'PT-1007',
      name: 'Kabir Malhotra',
      age: 35,
      gender: 'Male',
      bloodGroup: 'A-',
      phone: '+91 98991 22334',
      email: 'kabir.m@example.com',
      relation: 'Brother-in-Law',
      condition: 'Sleep Regulation & Magnesium Support',
      allergies: ['Shellfish'],
      assignedMedicines: ['Magnesium Glycinate 200mg', 'Omega-3 Fish Oil 1000mg'],
      doctorName: 'Dr. S. Kulkarni',
      lastVisitDate: formatDateLocal(addDays(today, -9)),
      nextCheckupDate: formatDateLocal(addDays(today, 21)),
      adherenceRate: 91,
      status: 'Stable',
      notes: 'Bedtime magnesium capsule helping improve sleep duration.',
      createdAt: addDays(today, -9).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_008',
      userId,
      patientCode: 'PT-1008',
      name: 'Meena Iyer',
      age: 63,
      gender: 'Female',
      bloodGroup: 'O+',
      phone: '+91 98220 55441',
      email: 'meena.iyer@example.com',
      relation: 'Aunt',
      condition: 'Osteopenia & Calcium Supplementation',
      allergies: ['Lactose'],
      assignedMedicines: ['Calcium + Zinc Forte', 'Vitamin D3 60K'],
      doctorName: 'Dr. Ananya Gupta',
      lastVisitDate: formatDateLocal(addDays(today, -16)),
      nextCheckupDate: formatDateLocal(addDays(today, 12)),
      adherenceRate: 89,
      status: 'Active',
      notes: 'Take supplements with afternoon meal and stay hydrated.',
      createdAt: addDays(today, -8).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_009',
      userId,
      patientCode: 'PT-1009',
      name: 'Sana Qureshi',
      age: 24,
      gender: 'Female',
      bloodGroup: 'B+',
      phone: '+91 98670 88990',
      email: 'sana.q@example.com',
      relation: 'Cousin',
      condition: 'Acute Sinusitis & Allergy Care',
      allergies: ['Codeine'],
      assignedMedicines: ['Amoxicillin 500mg', 'Cetirizine 10mg'],
      doctorName: 'Dr. K. Deshmukh',
      lastVisitDate: formatDateLocal(addDays(today, -4)),
      nextCheckupDate: formatDateLocal(addDays(today, 6)),
      adherenceRate: 86,
      status: 'Active',
      notes: 'Complete remaining antibiotic capsules and follow up next week.',
      createdAt: addDays(today, -6).toISOString(),
      updatedAt: today.toISOString()
    },
    {
      _id: 'pat_010',
      userId,
      patientCode: 'PT-1010',
      name: 'Devendra Patel',
      age: 67,
      gender: 'Male',
      bloodGroup: 'AB-',
      phone: '+91 98190 33221',
      email: 'devendra.p@example.com',
      relation: 'Care Ward',
      condition: 'Lipid Control & Gastric Protection',
      allergies: ['Cephalosporins'],
      assignedMedicines: ['Atorvastatin 10mg', 'Pantoprazole 40mg', 'Omega-3 Fish Oil 1000mg'],
      doctorName: 'Dr. Meera Nair',
      lastVisitDate: formatDateLocal(addDays(today, -2)),
      nextCheckupDate: formatDateLocal(addDays(today, 5)),
      adherenceRate: 74,
      status: 'Needs Attention',
      notes: 'Omega-3 Fish Oil critically low (2 softgels left); schedule refill immediately.',
      createdAt: addDays(today, -4).toISOString(),
      updatedAt: today.toISOString()
    }
  ];

  // Seed data for Ayesha & Imran profiles too so switching accounts has complete data
  const extraAccountSeeds = [
    {
      user: extraUsers[0],
      medicines: [
        {
          _id: 'med_ayesha_01',
          userId: extraUsers[0]._id,
          name: 'Amlodipine 5mg',
          dosage: '1 tablet (5 mg)',
          category: 'Heart & Cholesterol',
          scheduleSlots: [{ time: '08:30', label: 'Morning', instruction: 'After Breakfast' }],
          startDate: formatDateLocal(addDays(today, -20)),
          endDate: formatDateLocal(addDays(today, 40)),
          stockQuantity: 18,
          lowStockThreshold: 7,
          unit: 'tablets',
          reminderEnabled: true,
          notes: 'Blood pressure maintenance tablet.'
        },
        {
          _id: 'med_ayesha_02',
          userId: extraUsers[0]._id,
          name: 'Atorvastatin 10mg',
          dosage: '1 tablet (10 mg)',
          category: 'Heart & Cholesterol',
          scheduleSlots: [{ time: '21:30', label: 'Night', instruction: 'Before Bed' }],
          startDate: formatDateLocal(addDays(today, -20)),
          endDate: formatDateLocal(addDays(today, 40)),
          stockQuantity: 4,
          lowStockThreshold: 6,
          unit: 'tablets',
          reminderEnabled: true,
          notes: 'Low stock alert — refill before weekend.'
        }
      ],
      patients: [
        {
          _id: 'pat_ayesha_01',
          userId: extraUsers[0]._id,
          patientCode: 'PT-2001',
          name: 'Ayesha Khan',
          age: 54,
          gender: 'Female',
          bloodGroup: 'O+',
          phone: '+91 98112 34567',
          email: 'ayesha@gmail.com',
          relation: 'Self',
          condition: 'Hypertension & Cholesterol Management',
          allergies: ['Penicillin'],
          assignedMedicines: ['Amlodipine 5mg', 'Atorvastatin 10mg'],
          doctorName: 'Dr. Meera Nair',
          lastVisitDate: formatDateLocal(addDays(today, -8)),
          nextCheckupDate: formatDateLocal(addDays(today, 7)),
          adherenceRate: 90,
          status: 'Active',
          notes: 'Check BP twice weekly.'
        }
      ]
    },
    {
      user: extraUsers[1],
      medicines: [
        {
          _id: 'med_imran_01',
          userId: extraUsers[1]._id,
          name: 'Pantoprazole 40mg',
          dosage: '1 tablet (40 mg)',
          category: 'Digestive Health',
          scheduleSlots: [{ time: '07:30', label: 'Morning', instruction: 'Before Breakfast' }],
          startDate: formatDateLocal(addDays(today, -15)),
          endDate: formatDateLocal(addDays(today, 30)),
          stockQuantity: 12,
          lowStockThreshold: 5,
          unit: 'tablets',
          reminderEnabled: true,
          notes: 'Take 30 minutes before breakfast.'
        },
        {
          _id: 'med_imran_02',
          userId: extraUsers[1]._id,
          name: 'Amoxicillin 500mg',
          dosage: '1 capsule (500 mg)',
          category: 'Antibiotic',
          scheduleSlots: [
            { time: '14:00', label: 'Afternoon', instruction: 'After Lunch' },
            { time: '21:00', label: 'Night', instruction: 'After Dinner' }
          ],
          startDate: formatDateLocal(addDays(today, -5)),
          endDate: formatDateLocal(addDays(today, 10)),
          stockQuantity: 5,
          lowStockThreshold: 6,
          unit: 'capsules',
          reminderEnabled: true,
          notes: 'Complete prescribed course.'
        }
      ],
      patients: [
        {
          _id: 'pat_imran_01',
          userId: extraUsers[1]._id,
          patientCode: 'PT-3001',
          name: 'Imran Khan',
          age: 59,
          gender: 'Male',
          bloodGroup: 'A+',
          phone: '+91 97654 21098',
          email: 'imran@gmail.com',
          relation: 'Self',
          condition: 'Post-Infection Recovery & Acid Reflux',
          allergies: ['None Known'],
          assignedMedicines: ['Pantoprazole 40mg', 'Amoxicillin 500mg'],
          doctorName: 'Dr. R. Sharma',
          lastVisitDate: formatDateLocal(addDays(today, -5)),
          nextCheckupDate: formatDateLocal(addDays(today, 3)),
          adherenceRate: 85,
          status: 'Needs Attention',
          notes: 'Follow-up appointment in 3 days.'
        }
      ]
    }
  ];

  for (const extra of extraAccountSeeds) {
    const extraDoseLogs = [];
    const extraStockLogs = [];
    let extraSeq = 1;
    for (let dayOffset = -6; dayOffset <= -1; dayOffset++) {
      const targetDate = addDays(today, dayOffset);
      const dateStr = formatDateLocal(targetDate);
      for (const med of extra.medicines) {
        for (const slot of med.scheduleSlots) {
          const isMissed = (Math.abs(dayOffset) + extraSeq) % 6 === 0;
          extraDoseLogs.push({
            _id: `xlog_${extra.user._id}_${extraSeq++}`,
            userId: extra.user._id,
            medicineId: med._id,
            medicineName: med.name,
            dosage: med.dosage,
            date: dateStr,
            scheduledTime: slot.time,
            slotLabel: slot.label,
            instruction: slot.instruction,
            status: isMissed ? 'missed' : 'taken',
            takenAt: isMissed ? null : `${dateStr}T${slot.time}:00.000Z`,
            note: isMissed ? 'Missed scheduled reminder' : 'Marked as taken'
          });
        }
      }
    }
    for (const med of extra.medicines) {
      extraStockLogs.push({
        _id: `xstk_${med._id}`,
        userId: extra.user._id,
        medicineId: med._id,
        medicineName: med.name,
        change: med.stockQuantity,
        previousStock: 0,
        newStock: med.stockQuantity,
        reason: 'Initial Stock',
        createdAt: addDays(today, -10).toISOString(),
        updatedAt: addDays(today, -10).toISOString()
      });
    }
    extra.doseLogs = extraDoseLogs;
    extra.stockLogs = extraStockLogs;
  }

  return { user, extraUsers, medicines, doseLogs, stockLogs, patients, extraAccountSeeds };
}

module.exports = { buildSeedPayload, formatDateLocal };
