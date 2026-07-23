process.env.JWT_SECRET = 'test-secret';
process.env.CLIENT_URL = 'http://localhost:3000';

jest.mock('../config/data-source', () => require('../config/testDataSource'));

const request = require('supertest');
const app = require('../app');
const { initTestDb, truncateAll, closeTestDb } = require('./testDb');

beforeAll(async () => {
  await initTestDb();
});
beforeEach(async () => {
  await truncateAll();
});
afterAll(async () => {
  await closeTestDb();
});

describe('Auth', () => {
  test('registers a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user.role).toBe('user');
    expect(res.body.token).toBeDefined();
  });

  test('rejects registration with a duplicate email', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Alice', email: 'dup@example.com', password: 'password123' });
    const res = await request(app).post('/api/auth/register').send({ name: 'Alice2', email: 'dup@example.com', password: 'password123' });

    expect(res.status).toBe(409);
  });

  test('rejects a password shorter than 6 characters', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Bob', email: 'bob@example.com', password: '123' });
    expect(res.status).toBe(400);
  });

  test('logs in with correct credentials', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Carl', email: 'carl@example.com', password: 'password123' });
    const res = await request(app).post('/api/auth/login').send({ email: 'carl@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects an incorrect password', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Dana', email: 'dana@example.com', password: 'password123' });
    const res = await request(app).post('/api/auth/login').send({ email: 'dana@example.com', password: 'wrongpass' });

    expect(res.status).toBe(401);
  });

  test('/api/auth/me requires a valid token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});