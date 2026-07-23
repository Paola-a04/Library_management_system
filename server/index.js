require('dotenv').config();
const REQUIRED_ENV_VARS = ['JWT_SECRET', 'PGHOST', 'PGDATABASE', 'PGUSER'];
const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variable(s): ${missing.join(', ')}`);
  console.error('Check your .env file before starting the server.');
  process.exit(1);
}

const AppDataSource = require('./config/data-source');
const app = require('./app');

const PORT = process.env.PORT || 5000;

AppDataSource.initialize()
  .then(() => {
    console.log('Database connected');
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Unable to connect to the database:', err);
    process.exit(1);
  });