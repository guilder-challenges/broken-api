import { Router, Request, Response } from 'express'
import { getDB } from '../db'
import { requireAuth } from '../middleware'

const router = Router()

/**
 * GET /posts - List published posts with author info
 * BUG #3: The JOIN uses wrong column name - 'user_id' instead of 'author_id'
 * This causes a SQLite error because 'user_id' doesn't exist in the posts table
 */
router.get('/', (req: Request, res: Response) => {
  const db = getDB()

  try {
    // BUG: posts.user_id should be posts.author_id
    const posts = db.prepare(`
      SELECT posts.id, posts.title, posts.body, posts.published,
             users.name as author_name, users.email as author_email
      FROM posts
      JOIN users ON users.id = posts.user_id
      WHERE posts.published = 1
      ORDER BY posts.created_at DESC
    `).all()

    res.json({ posts })
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch posts', details: err.message })
  }
})

router.get('/:id', (req: Request, res: Response) => {
  const db = getDB()

  const post = db.prepare(`
    SELECT posts.*, users.name as author_name
    FROM posts
    JOIN users ON users.id = posts.author_id
    WHERE posts.id = ?
  `).get(req.params.id)

  if (!post) {
    return res.status(404).json({ error: 'Post not found' })
  }

  res.json(post)
})

router.post('/', requireAuth, (req: Request, res: Response) => {
  const { title, body, author_id } = req.body

  if (!title || !body || !author_id) {
    return res.status(400).json({ error: 'title, body, and author_id are required' })
  }

  const db = getDB()
  const result = db.prepare('INSERT INTO posts (title, body, author_id) VALUES (?, ?, ?)').run(title, body, author_id)

  res.status(201).json({ id: result.lastInsertRowid, title, body, author_id })
})

export default router
