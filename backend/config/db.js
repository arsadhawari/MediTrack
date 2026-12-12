const mongoose = require('mongoose');

let isMongoConnected = false;
let connectPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    isMongoConnected = true;
    return true;
  }

  if (connectPromise) {
    return connectPromise;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri && (process.env.VERCEL || process.env.RENDER)) {
    isMongoConnected = false;
    return false;
  }

  const targetUri = uri || 'mongodb://127.0.0.1:27017/meditrack';
  connectPromise = mongoose
    .connect(targetUri, {
      serverSelectionTimeoutMS: uri ? 10000 : 2500
    })
    .then(() => {
      isMongoConnected = true;
      console.log('MongoDB connected');
      return true;
    })
    .catch(() => {
      isMongoConnected = false;
      console.log('MongoDB not running locally; using persistent JSON datastore (backend/data/db.json).');
      return false;
    })
    .finally(() => {
      connectPromise = null;
    });

  return connectPromise;
}

function getIsMongoConnected() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDatabase, getIsMongoConnected };
