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

describe('Books', () => {
  test('requires auth to list books', async () => {
    const res = await request(app).get('/api/books');
    expect(res.status).toBe(401);
  });

  test('creates and lists a book for the logged-in user', async () => {
    const token = await registerAndLogin('reader@example.com');

    const create = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi', status: 'reading', price: 12.99, pages: 412 });
    expect(create.status).toBe(201);
    expect(create.body.book.title).toBe('Dune');

    const list = await request(app).get('/api/books').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.books).toHaveLength(1);
    expect(Number(list.body.books[0].price)).toBeCloseTo(12.99);
  });

  test('rejects a book with no title or author', async () => {
    const token = await registerAndLogin('reader2@example.com');
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({ genre: 'Sci-Fi' });
    expect(res.status).toBe(400);
  });

  test('rejects an invalid reading status', async () => {
    const token = await registerAndLogin('reader3@example.com');
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'X', author: 'Y', status: 'not_a_real_status' });
    expect(res.status).toBe(400);
  });

  test('updates and deletes a book', async () => {
    const token = await registerAndLogin('reader4@example.com');
    const create = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Foundation', author: 'Isaac Asimov', status: 'want_to_read' });
    const id = create.body.book.id;

    const update = await request(app)
      .put(`/api/books/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });
    expect(update.status).toBe(200);
    expect(update.body.book.status).toBe('completed');

    const del = await request(app).delete(`/api/books/${id}`).set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(200);

    const list = await request(app).get('/api/books').set('Authorization', `Bearer ${token}`);
    expect(list.body.books).toHaveLength(0);
  });

  test('a user cannot see or edit another user\'s books', async () => {
    const tokenA = await registerAndLogin('userA@example.com');
    const tokenB = await registerAndLogin('userB@example.com');

    const created = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Secret Book', author: 'A' });
    const bookId = created.body.book.id;

    const listB = await request(app).get('/api/books').set('Authorization', `Bearer ${tokenB}`);
    expect(listB.body.books).toHaveLength(0);

    const editAttempt = await request(app)
      .put(`/api/books/${bookId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'completed' });
    expect(editAttempt.status).toBe(404); 
  });
});