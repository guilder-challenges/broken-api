import express from 'express'
import userRoutes from './routes/users'
import postRoutes from './routes/posts'
import { errorHandler } from './middleware'

const app = express()

app.use(express.json())
app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/users', userRoutes)
app.use('/posts', postRoutes)
app.use(errorHandler)

export default app

// Only listen if run directly
if (require.main === module) {
  const PORT = process.env.PORT || 3000
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}
