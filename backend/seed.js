require('dotenv').config();
const { connectDatabase } = require('./config/db');
const { ensureSeeded } = require('./services/store');

(async () => {
  await connectDatabase();
  await ensureSeeded();
  console.log('Seed check complete.');
  process.exit(0);
})();
