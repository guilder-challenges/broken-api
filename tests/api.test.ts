import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../src/app'
import { resetDB } from '../src/db'

beforeEach(() => {
  resetDB()
})

describe('Health', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })
})

describe('Users API', () => {
  it('GET /users returns first page of users', async () => {
    const res = await request(app)
      .get('/users?page=1&limit=10')
      .set('x-user-role', 'user')

    expect(res.status).toBe(200)
    expect(res.body.users).toHaveLength(10)
    // First page should start with User 1
    expect(res.body.users[0].name).toBe('User 1')
  })

  it('GET /users page=2 returns next set', async () => {
    const res = await request(app)
      .get('/users?page=2&limit=10')
      .set('x-user-role', 'user')

    expect(res.status).toBe(200)
    expect(res.body.users).toHaveLength(10)
    expect(res.body.users[0].name).toBe('User 11')
  })

  it('GET /users requires auth', async () => {
    const res = await request(app).get('/users')

    expect(res.status).toBe(401)
    // Should NOT have any user data in a 401 response
    expect(res.body.users).toBeUndefined()
  })

  it('GET /users/:id returns single user', async () => {
    const res = await request(app)
      .get('/users/1')
      .set('x-user-role', 'user')

    expect(res.status).toBe(200)
    expect(res.body.name).toBe('User 1')
  })

  it('DELETE /users/:id requires admin', async () => {
    const res = await request(app)
      .delete('/users/20')
      .set('x-user-role', 'user')

    expect(res.status).toBe(403)
  })
})

describe('Posts API', () => {
  it('GET /posts returns published posts with author info', async () => {
    const res = await request(app).get('/posts')

    expect(res.status).toBe(200)
    expect(res.body.posts.length).toBeGreaterThan(0)
    // Each post should have author_name from the JOIN
    expect(res.body.posts[0]).toHaveProperty('author_name')
  })

  it('GET /posts/:id returns single post', async () => {
    const res = await request(app).get('/posts/1')

    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Post 1')
    expect(res.body).toHaveProperty('author_name')
  })

  it('POST /posts creates a new post', async () => {
    const res = await request(app)
      .post('/posts')
      .set('x-user-role', 'user')
      .send({ title: 'New Post', body: 'Content here', author_id: 1 })

    expect(res.status).toBe(201)
    expect(res.body.title).toBe('New Post')
  })
})
