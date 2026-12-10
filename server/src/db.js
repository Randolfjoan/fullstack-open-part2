// Persistencia en db.json: el estado inicial del servidor.
//
// dbPath permite apuntar a un fichero temporal en los tests, para que la
// suite no toque el db.json del repositorio.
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
