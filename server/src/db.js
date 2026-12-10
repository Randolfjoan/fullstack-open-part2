// Persistence in db.json: the initial state of the server.
//
// dbPath allows pointing at a temporary file in the tests, so that the
// suite does not touch the db.json of the repository.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const DEFAULT_DB_PATH = path.join(HERE, '..', 'db.json')

export function readDb(dbPath = DEFAULT_DB_PATH) {
  const raw = fs.readFileSync(dbPath, 'utf-8')
  return JSON.parse(raw)
}

export function writeDb(db, dbPath = DEFAULT_DB_PATH) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2) + '\n', 'utf-8')
}

export function nextId(db) {
  const ids = db.persons.map((p) => p.id)
  return ids.length ? Math.max(...ids) + 1 : 1
}
