import { Router, Request, Response } from 'express'
import { getDB } from '../db'
import { requireAuth, requireAdmin } from '../middleware'

const router = Router()

/**
 * GET /users - List users with pagination
 * BUG #1: The offset calculation is wrong.
 * With page=1, limit=10, offset should be 0 but calculates to 10.
 * Formula: (page * limit) should be ((page - 1) * limit)
 */
router.get('/', requireAuth, (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1
  const limit = parseInt(req.query.limit as string) || 10

  // BUG: This should be (page - 1) * limit
  const offset = page * limit

  const db = getDB()
  const users = db.prepare('SELECT id, name, email, role FROM users LIMIT ? OFFSET ?').all(limit, offset)
  const total = (db.prepare('SELECT COUNT(*) as count FROM users').get() as any).count

  res.json({
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  })
})

router.get('/:id', requireAuth, (req: Request, res: Response) => {
  const db = getDB()
  const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(req.params.id)

  if (!user) {
    return res.status(404).json({ error: 'User not found' })
  }

  res.json(user)
})

router.delete('/:id', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = getDB()
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id)

  if (result.changes === 0) {
    return res.status(404).json({ error: 'User not found' })
  }

  res.json({ message: 'User deleted' })
})

export default router
