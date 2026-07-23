require('reflect-metadata');
const { DataSource } = require('typeorm');
require('dotenv').config();

const User = require('../entities/User');
const Book = require('../entities/Book');

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  username: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  synchronize: true,
  logging: false,
  entities: [User, Book],
  ssl: process.env.PG_REQUIRE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

module.exports = AppDataSource;