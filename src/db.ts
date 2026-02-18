import Database from 'better-sqlite3'

let db: Database.Database

export function getDB(): Database.Database {
  if (!db) {
    db = new Database(':memory:')
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT DEFAULT 'user',
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        author_id INTEGER NOT NULL,
        published INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (author_id) REFERENCES users(id)
      );
    `)

    // Seed data
    const insertUser = db.prepare('INSERT INTO users (name, email, role) VALUES (?, ?, ?)')
    const insertPost = db.prepare('INSERT INTO posts (title, body, author_id, published) VALUES (?, ?, ?, ?)')

    for (let i = 1; i <= 20; i++) {
      insertUser.run(`User ${i}`, `user${i}@example.com`, i <= 2 ? 'admin' : 'user')
    }

    for (let i = 1; i <= 50; i++) {
      insertPost.run(`Post ${i}`, `Body of post ${i}`, ((i - 1) % 20) + 1, i % 3 !== 0 ? 1 : 0)
    }
  }
  return db
}

export function resetDB() {
  if (db) {
    db.close()
    db = undefined as any
  }
}
