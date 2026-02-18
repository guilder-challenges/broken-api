import { Request, Response, NextFunction } from 'express'

/**
 * Simple auth middleware - checks for x-user-role header
 * BUG #2: When role is missing, the middleware sends a 401 response
 * but does NOT return, so execution continues to the route handler.
 * This causes "headers already sent" errors on some requests.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const role = req.headers['x-user-role'] as string

  if (!role) {
    res.status(401).json({ error: 'Authentication required' })
    // BUG: Missing return here! Should be: return;
    // Without return, next() is called after sending 401
  }

  next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const role = req.headers['x-user-role'] as string

  if (role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }

  next()
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  console.error('Error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
}
