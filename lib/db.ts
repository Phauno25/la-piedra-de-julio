import Database from "better-sqlite3"
import { mkdirSync } from "node:fs"
import { join } from "node:path"

export type PredictionRow = {
  id: number
  name: string
  email: string
  prediction_date: string
  avatar_src: string | null
  created_at: string
  updated_at: string
}

const dataDirectory = join(process.cwd(), "data")
const databasePath = join(dataDirectory, "julio.sqlite")

declare global {
  var __julioDatabase: Database.Database | undefined
}

function createDatabase() {
  mkdirSync(dataDirectory, { recursive: true })

  const db = new Database(databasePath)

  db.pragma("journal_mode = WAL")
  db.exec(`
    CREATE TABLE IF NOT EXISTS predictions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      prediction_date TEXT NOT NULL,
      avatar_src TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `)

  return db
}

export const db = globalThis.__julioDatabase ?? createDatabase()

if (process.env.NODE_ENV !== "production") {
  globalThis.__julioDatabase = db
}
