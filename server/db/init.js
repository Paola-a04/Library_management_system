require('dotenv').config();
const AppDataSource = require('../config/data-source');

async function init() {
  console.log('Connecting to database');
  await AppDataSource.initialize(); 

  console.log('Tables created (users, books).');
  console.log('Done!');
  await AppDataSource.destroy();
}

init().catch((err) => {
  console.error('Init failed:', err);
  process.exit(1);
});