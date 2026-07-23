require('reflect-metadata');
const { DataSource } = require('typeorm');
const User = require('../entities/User');
const Book = require('../entities/Book');


const TestDataSource = new DataSource({
  type: 'postgres',
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT),
  username: process.env.PGUSER ,
  password: process.env.PGPASSWORD ,
  database: process.env.PGTESTDATABASE ,
  synchronize: true,
  dropSchema: true, 
  logging: false,
  entities: [User, Book],
});

module.exports = TestDataSource;