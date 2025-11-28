process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const app = require('../index');

describe('Auth service', () => {
  const baseUser = { email: 'test@example.com', password: 'password123', name: 'Test User' };

  it('registers a new user', async () => {
    const response = await request(app).post('/api/auth/register').send(baseUser);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ email: baseUser.email, name: baseUser.name, role: 'user' });
  });

  it('logs in an existing user and returns tokens', async () => {
    await request(app).post('/api/auth/register').send({ ...baseUser, email: 'login@example.com' });
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: baseUser.password });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('accessToken');
    expect(response.body).toHaveProperty('refreshToken');
    expect(response.body.user).toMatchObject({ email: 'login@example.com' });
  });
});

