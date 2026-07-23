process.env.JWT_SECRET = 'test-secret';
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

async function registerAndLogin(email) {
  await request(app).post('/api/auth/register').send({ name: 'Reader', email, password: 'password123' });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
  return res.body.token;
}

describe('Recommendation engine', () => {
  test('a brand-new user with no books gets popularity-based suggestions, not an empty list', async () => {
    const tokenA = await registerAndLogin('a@example.com');
    const tokenNew = await registerAndLogin('new@example.com');

    await request(app).post('/api/books').set('Authorization', `Bearer ${tokenA}`).send({ title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi' });

    const res = await request(app).get('/api/recommendations').set('Authorization', `Bearer ${tokenNew}`);
    expect(res.status).toBe(200);
    expect(res.body.basis).toBe('popular');
    expect(res.body.recommendations.length).toBeGreaterThan(0);
  });

  test('never recommends a book the user already owns', async () => {
    const tokenA = await registerAndLogin('a2@example.com');
    const tokenB = await registerAndLogin('b2@example.com');

    await request(app).post('/api/books').set('Authorization', `Bearer ${tokenA}`).send({ title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi', status: 'completed' });
    await request(app).post('/api/books').set('Authorization', `Bearer ${tokenB}`).send({ title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi', status: 'completed' });

    const res = await request(app).get('/api/recommendations').set('Authorization', `Bearer ${tokenB}`);
    const titles = res.body.recommendations.map((r) => r.title);
    expect(titles).not.toContain('Dune');
  });

  test('weights genre matches from reading/completed books over the wishlist', async () => {
    const tokenMe = await registerAndLogin('me@example.com');
    const tokenOther = await registerAndLogin('other@example.com');
    await request(app).post('/api/books').set('Authorization', `Bearer ${tokenMe}`).send({ title: 'My Fantasy Book', author: 'X', genre: 'Fantasy', status: 'completed' });
    
    await request(app).post('/api/books').set('Authorization', `Bearer ${tokenOther}`).send({ title: 'Their Fantasy Book', author: 'Y', genre: 'Fantasy', status: 'completed' });
    await request(app).post('/api/books').set('Authorization', `Bearer ${tokenOther}`).send({ title: 'Their History Book', author: 'Z', genre: 'History', status: 'completed' });

    const res = await request(app).get('/api/recommendations').set('Authorization', `Bearer ${tokenMe}`);
    const titles = res.body.recommendations.map((r) => r.title);
    expect(titles).toContain('Their Fantasy Book');
    expect(titles.indexOf('Their Fantasy Book')).toBeLessThan(titles.indexOf('Their History Book'));
  });
});