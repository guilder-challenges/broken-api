# The Broken API Challenge

This Express API has **3 bugs** hidden across routes, middleware, and the database layer. Your job is to find and fix all of them.

## Symptoms

- Pagination returns wrong results
- Some authenticated requests behave strangely
- One endpoint always returns a 500 error

## Getting Started

```bash
npm install
npm run build
npm test  # Tests will FAIL until bugs are fixed
```

## API Endpoints

- `GET /health` - Health check
- `GET /users?page=1&limit=10` - List users (requires auth: `x-user-role` header)
- `GET /users/:id` - Get user (requires auth)
- `DELETE /users/:id` - Delete user (requires admin)
- `GET /posts` - List published posts
- `GET /posts/:id` - Get single post
- `POST /posts` - Create post (requires auth)

## The Challenge

Find all 3 bugs and make all tests pass. The bugs are in different layers:
1. A route handler issue
2. A middleware issue
3. A database query issue
