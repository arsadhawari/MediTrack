const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const User = require('../models/User');
const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const StockLog = require('../models/StockLog');
const Patient = require('../models/Patient');
const { getIsMongoConnected } = require('../config/db');
const { buildSeedPayload } = require('../data/seedData');

const BUNDLED_DB_FILE = path.join(__dirname, '..', 'data', 'db.json');
const DB_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), 'meditrack_db.json')
  : BUNDLED_DB_FILE;

function makeId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function readJsonDb() {
  if (!fs.existsSync(DB_FILE)) {
    if (process.env.VERCEL && fs.existsSync(BUNDLED_DB_FILE)) {
      const seedCopy = fs.readFileSync(BUNDLED_DB_FILE, 'utf8');
      fs.writeFileSync(DB_FILE, seedCopy, 'utf8');
    } else {
      return { users: [], medicines: [], doseLogs: [], stockLogs: [], patients: [] };
    }
  }
  const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  return {
    users: parsed.users || [],
    medicines: parsed.medicines || [],
    doseLogs: parsed.doseLogs || [],
    stockLogs: parsed.stockLogs || [],
    patients: parsed.patients || []
  };
}

function writeJsonDb(data) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

async function seedAccountMongo(accountUser, meds, logs, stkLogs, pats) {
  let existing = await User.findOne({ email: accountUser.email }).lean();
  if (!existing) {
    const createdUser = await User.create({
      name: accountUser.name,
      email: accountUser.email,
      passwordHash: accountUser.passwordHash,
      age: accountUser.age,
      bloodGroup: accountUser.bloodGroup,
      phone: accountUser.phone,
      emergencyContact: accountUser.emergencyContact
    });
    existing = createdUser.toObject();
  }

  const realUserId = String(existing._id);
  const currentMeds = await Medicine.find({ userId: realUserId }).lean();
  const medByName = new Map(currentMeds.map((m) => [m.name, m]));
  const medIdMap = {};

  for (const m of meds) {
    if (medByName.has(m.name)) {
      medIdMap[m._id] = String(medByName.get(m.name)._id);
    } else {
      const createdMed = await Medicine.create({ ...m, _id: undefined, userId: realUserId });
      medIdMap[m._id] = String(createdMed._id);
    }
  }

  const doseCount = await DoseLog.countDocuments({ userId: realUserId });
  if (doseCount === 0 && logs.length > 0) {
    for (const d of logs) {
      await DoseLog.create({
        ...d,
        _id: undefined,
        userId: realUserId,
        medicineId: medIdMap[d.medicineId] || d.medicineId
      });
    }
  }

  const stockCount = await StockLog.countDocuments({ userId: realUserId });
  if (stockCount === 0 && stkLogs.length > 0) {
    for (const s of stkLogs) {
      await StockLog.create({
        ...s,
        _id: undefined,
        userId: realUserId,
        medicineId: medIdMap[s.medicineId] || s.medicineId
      });
    }
  }

  const currentPats = await Patient.find({ userId: realUserId }).lean();
  const existingCodes = new Set(currentPats.map((p) => p.patientCode));
  for (const p of pats) {
    if (!existingCodes.has(p.patientCode)) {
      await Patient.create({ ...p, _id: undefined, userId: realUserId });
    }
  }
}

function seedAccountJson(db, accountUser, meds, logs, stkLogs, pats) {
  let existing = db.users.find((u) => u.email === accountUser.email);
  if (!existing) {
    db.users.push(accountUser);
    existing = accountUser;
  }

  const realUserId = existing._id;
  const userMeds = db.medicines.filter((m) => m.userId === realUserId);
  const medByName = new Map(userMeds.map((m) => [m.name, m]));
  const medIdMap = {};

  for (const m of meds) {
    if (medByName.has(m.name)) {
      medIdMap[m._id] = medByName.get(m.name)._id;
    } else {
      const newMed = { ...m, userId: realUserId };
      if (db.medicines.some((x) => x._id === newMed._id)) {
        newMed._id = makeId('med');
      }
      db.medicines.push(newMed);
      medIdMap[m._id] = newMed._id;
    }
  }

  const hasDoses = db.doseLogs.some((d) => d.userId === realUserId);
  if (!hasDoses && logs.length > 0) {
    for (const d of logs) {
      db.doseLogs.push({
        ...d,
        _id: makeId('log'),
        userId: realUserId,
        medicineId: medIdMap[d.medicineId] || d.medicineId
      });
    }
  }

  const hasStockLogs = db.stockLogs.some((s) => s.userId === realUserId);
  if (!hasStockLogs && stkLogs.length > 0) {
    for (const s of stkLogs) {
      db.stockLogs.push({
        ...s,
        _id: makeId('stk'),
        userId: realUserId,
        medicineId: medIdMap[s.medicineId] || s.medicineId
      });
    }
  }

  const existingCodes = new Set(
    db.patients.filter((p) => p.userId === realUserId).map((p) => p.patientCode)
  );
  for (const p of pats) {
    if (!existingCodes.has(p.patientCode)) {
      const newPat = { ...p, userId: realUserId };
      if (db.patients.some((x) => x._id === newPat._id)) {
        newPat._id = makeId('pat');
      }
      db.patients.push(newPat);
    }
  }
}

async function ensureSeeded() {
  const payload = await buildSeedPayload();
  if (getIsMongoConnected()) {
    await seedAccountMongo(
      payload.user,
      payload.medicines,
      payload.doseLogs,
      payload.stockLogs,
      payload.patients
    );
    for (const extra of payload.extraAccountSeeds || []) {
      await seedAccountMongo(
        extra.user,
        extra.medicines,
        extra.doseLogs || [],
        extra.stockLogs || [],
        extra.patients
      );
    }
    console.log('MongoDB seed sync complete.');
    return;
  }

  const db = readJsonDb();
  seedAccountJson(
    db,
    payload.user,
    payload.medicines,
    payload.doseLogs,
    payload.stockLogs,
    payload.patients
  );
  for (const extra of payload.extraAccountSeeds || []) {
    seedAccountJson(
      db,
      extra.user,
      extra.medicines,
      extra.doseLogs || [],
      extra.stockLogs || [],
      extra.patients
    );
  }
  writeJsonDb(db);
  console.log('JSON datastore seed sync complete.');
}

const store = {
  async findUserByEmail(email) {
    const cleanEmail = email.toLowerCase().trim();
    if (getIsMongoConnected()) {
      return User.findOne({ email: cleanEmail }).lean();
    }
    const db = readJsonDb();
    return db.users.find((u) => u.email === cleanEmail) || null;
  },

  async findUserById(id) {
    if (getIsMongoConnected()) {
      return User.findById(id).lean();
    }
    const db = readJsonDb();
    return db.users.find((u) => u._id === id) || null;
  },

  async createUser(userData) {
    if (getIsMongoConnected()) {
      const doc = await User.create(userData);
      return doc.toObject();
    }
    const db = readJsonDb();
    const now = new Date().toISOString();
    const user = { _id: makeId('usr'), ...userData, createdAt: now, updatedAt: now };
    db.users.push(user);
    writeJsonDb(db);
    return user;
  },

  async updateUser(id, updates) {
    if (getIsMongoConnected()) {
      return User.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const db = readJsonDb();
    const idx = db.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...updates, updatedAt: new Date().toISOString() };
    writeJsonDb(db);
    return db.users[idx];
  },

  async listMedicines(userId) {
    if (getIsMongoConnected()) {
      return Medicine.find({ userId }).sort({ createdAt: -1 }).lean();
    }
    const db = readJsonDb();
    return db.medicines
      .filter((m) => m.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findMedicine(id, userId) {
    if (getIsMongoConnected()) {
      return Medicine.findOne({ _id: id, userId }).lean();
    }
    const db = readJsonDb();
    return db.medicines.find((m) => m._id === id && m.userId === userId) || null;
  },

  async createMedicine(data) {
    if (getIsMongoConnected()) {
      const doc = await Medicine.create(data);
      return doc.toObject();
    }
    const db = readJsonDb();
    const now = new Date().toISOString();
    const med = { _id: makeId('med'), ...data, createdAt: now, updatedAt: now };
    db.medicines.push(med);
    writeJsonDb(db);
    return med;
  },

  async updateMedicine(id, userId, updates) {
    if (getIsMongoConnected()) {
      return Medicine.findOneAndUpdate({ _id: id, userId }, updates, { new: true }).lean();
    }
    const db = readJsonDb();
    const idx = db.medicines.findIndex((m) => m._id === id && m.userId === userId);
    if (idx === -1) return null;
    db.medicines[idx] = { ...db.medicines[idx], ...updates, updatedAt: new Date().toISOString() };
    writeJsonDb(db);
    return db.medicines[idx];
  },

  async deleteMedicine(id, userId) {
    if (getIsMongoConnected()) {
      const res = await Medicine.findOneAndDelete({ _id: id, userId }).lean();
      return Boolean(res);
    }
    const db = readJsonDb();
    const before = db.medicines.length;
    db.medicines = db.medicines.filter((m) => !(m._id === id && m.userId === userId));
    if (db.medicines.length === before) return false;
    writeJsonDb(db);
    return true;
  },

  async listDoseLogs(userId, filters = {}) {
    if (getIsMongoConnected()) {
      const query = { userId };
      if (filters.medicineId) query.medicineId = filters.medicineId;
      if (filters.status) query.status = filters.status;
      if (filters.date) query.date = filters.date;
      if (filters.from || filters.to) {
        query.date = {};
        if (filters.from) query.date.$gte = filters.from;
        if (filters.to) query.date.$lte = filters.to;
      }
      return DoseLog.find(query).sort({ date: -1, scheduledTime: -1 }).lean();
    }
    const db = readJsonDb();
    return db.doseLogs
      .filter((log) => {
        if (log.userId !== userId) return false;
        if (filters.medicineId && log.medicineId !== filters.medicineId) return false;
        if (filters.status && log.status !== filters.status) return false;
        if (filters.date && log.date !== filters.date) return false;
        if (filters.from && log.date < filters.from) return false;
        if (filters.to && log.date > filters.to) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.scheduledTime.localeCompare(a.scheduledTime);
      });
  },

  async upsertDoseLog(match, data) {
    if (getIsMongoConnected()) {
      return DoseLog.findOneAndUpdate(
        match,
        { $set: data },
        { new: true, upsert: true }
      ).lean();
    }
    const db = readJsonDb();
    const now = new Date().toISOString();
    const idx = db.doseLogs.findIndex(
      (l) =>
        l.userId === match.userId &&
        l.medicineId === match.medicineId &&
        l.date === match.date &&
        l.scheduledTime === match.scheduledTime
    );
    if (idx !== -1) {
      db.doseLogs[idx] = { ...db.doseLogs[idx], ...data, updatedAt: now };
      writeJsonDb(db);
      return db.doseLogs[idx];
    }
    const newLog = { _id: makeId('log'), ...match, ...data, createdAt: now, updatedAt: now };
    db.doseLogs.push(newLog);
    writeJsonDb(db);
    return newLog;
  },

  async listStockLogs(userId) {
    if (getIsMongoConnected()) {
      return StockLog.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
    }
    const db = readJsonDb();
    return db.stockLogs
      .filter((s) => s.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 50);
  },

  async createStockLog(data) {
    if (getIsMongoConnected()) {
      const doc = await StockLog.create(data);
      return doc.toObject();
    }
    const db = readJsonDb();
    const now = new Date().toISOString();
    const entry = { _id: makeId('stk'), ...data, createdAt: now, updatedAt: now };
    db.stockLogs.push(entry);
    writeJsonDb(db);
    return entry;
  },

  async listPatients(userId) {
    if (getIsMongoConnected()) {
      return Patient.find({ userId }).sort({ createdAt: -1 }).lean();
    }
    const db = readJsonDb();
    return db.patients
      .filter((p) => p.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findPatient(id, userId) {
    if (getIsMongoConnected()) {
      return Patient.findOne({ _id: id, userId }).lean();
    }
    const db = readJsonDb();
    return db.patients.find((p) => p._id === id && p.userId === userId) || null;
  },

  async createPatient(data) {
    if (getIsMongoConnected()) {
      const doc = await Patient.create(data);
      return doc.toObject();
    }
    const db = readJsonDb();
    const now = new Date().toISOString();
    const patient = { _id: makeId('pat'), ...data, createdAt: now, updatedAt: now };
    db.patients.push(patient);
    writeJsonDb(db);
    return patient;
  },

  async updatePatient(id, userId, updates) {
    if (getIsMongoConnected()) {
      return Patient.findOneAndUpdate({ _id: id, userId }, updates, { new: true }).lean();
    }
    const db = readJsonDb();
    const idx = db.patients.findIndex((p) => p._id === id && p.userId === userId);
    if (idx === -1) return null;
    db.patients[idx] = { ...db.patients[idx], ...updates, updatedAt: new Date().toISOString() };
    writeJsonDb(db);
    return db.patients[idx];
  },

  async deletePatient(id, userId) {
    if (getIsMongoConnected()) {
      const res = await Patient.findOneAndDelete({ _id: id, userId }).lean();
      return Boolean(res);
    }
    const db = readJsonDb();
    const before = db.patients.length;
    db.patients = db.patients.filter((p) => !(p._id === id && p.userId === userId));
    if (db.patients.length === before) return false;
    writeJsonDb(db);
    return true;
  }
};

async function seedForExistingUser(userId) {
  const payload = await buildSeedPayload();
  const user = await store.findUserById(userId);
  if (!user) return;
  const targetUser = { ...payload.user, ...user, _id: user._id, email: user.email };
  if (getIsMongoConnected()) {
    await seedAccountMongo(
      targetUser,
      payload.medicines,
      payload.doseLogs,
      payload.stockLogs,
      payload.patients
    );
    return;
  }
  const db = readJsonDb();
  seedAccountJson(
    db,
    targetUser,
    payload.medicines,
    payload.doseLogs,
    payload.stockLogs,
    payload.patients
  );
  writeJsonDb(db);
}

module.exports = { store, ensureSeeded, seedForExistingUser };
