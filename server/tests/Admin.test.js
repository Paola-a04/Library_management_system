process.env.JWT_SECRET = 'test-secret';
jest.mock('../config/data-source', () => require('../config/testDataSource'));

const request = require('supertest');
const app = require('../app');
const { initTestDb, truncateAll, closeTestDb, TestDataSource } = require('./testDb');
const User = require('../entities/User');

beforeAll(async () => {
  await initTestDb();
});
beforeEach(async () => {
  await truncateAll();
});
afterAll(async () => {
  await closeTestDb();
});

async function registerAndLogin(email, name = 'User') {
  await request(app).post('/api/auth/register').send({ name, email, password: 'password123' });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
  return res.body.token;
}

async function makeAdminAndRelogin(email) {
  const repo = TestDataSource.getRepository(User);
  const user = await repo.findOneBy({ email });
  user.role = 'admin';
  await repo.save(user);
  const res = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
  return res.body.token;
}

describe('Admin', () => {
  test('a regular user cannot access admin routes', async () => {
    const token = await registerAndLogin('plain@example.com');
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('an admin can list all users', async () => {
    await registerAndLogin('plain2@example.com');
    await registerAndLogin('admin@example.com', 'Admin');
    const adminToken = await makeAdminAndRelogin('admin@example.com');

    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.users.length).toBeGreaterThanOrEqual(2);
  });

  test('an admin cannot change their own role', async () => {
    await registerAndLogin('admin2@example.com', 'Admin2');
    const adminToken = await makeAdminAndRelogin('admin2@example.com');
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${adminToken}`);

    const res = await request(app)
      .patch(`/api/admin/users/${me.body.user.id}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'user' });
    expect(res.status).toBe(400);
  });

  test('an admin cannot delete their own account', async () => {
    await registerAndLogin('admin3@example.com', 'Admin3');
    const adminToken = await makeAdminAndRelogin('admin3@example.com');
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${adminToken}`);

    const res = await request(app).delete(`/api/admin/users/${me.body.user.id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(400);
  });

  test('an admin can see and edit any user\'s books', async () => {
    const userToken = await registerAndLogin('owner@example.com');
    await registerAndLogin('admin4@example.com', 'Admin4');
    const adminToken = await makeAdminAndRelogin('admin4@example.com');

    await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'Some Book', author: 'Someone' });

    const allBooks = await request(app).get('/api/admin/books').set('Authorization', `Bearer ${adminToken}`);
    expect(allBooks.status).toBe(200);
    expect(allBooks.body.books).toHaveLength(1);

    const bookId = allBooks.body.books[0].id;
    const update = await request(app)
      .put(`/api/admin/books/${bookId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'completed' });
    expect(update.status).toBe(200);
  });
});