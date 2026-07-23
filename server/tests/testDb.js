const TestDataSource = require('../config/testDataSource');

async function initTestDb() {
  if (!TestDataSource.isInitialized) {
    await TestDataSource.initialize();
  }
}

async function truncateAll() {
  await TestDataSource.query('TRUNCATE TABLE books, users RESTART IDENTITY CASCADE');
}

async function closeTestDb() {
  if (TestDataSource.isInitialized) {
    await TestDataSource.destroy();
  }
}

module.exports = { initTestDb, truncateAll, closeTestDb, TestDataSource };