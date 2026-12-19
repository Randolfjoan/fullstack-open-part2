// REST API of the phonebook.
//
// Exercises 2.12 to 2.17: the numbers are stored on the server, deleting is
// a DELETE, updating an existing number is a PUT, and a request for a
// non-existent resource answers 404 (which the frontend must turn into an
// error message, not into an uncaught exception).
import { Router } from 'express'

import { nextId, readDb, writeDb } from './db.js'

export function createApiRouter({ dbPath } = {}) {
  const router = Router()

  router.get('/persons', (req, res) => {
    res.json(readDb(dbPath).persons)
  })

  router.post('/persons', (req, res) => {
    const { name, number = '', address = '' } = req.body || {}
    const trimmedName = typeof name === 'string' ? name.trim() : ''
    if (!trimmedName) {
      return res.status(400).json({ error: 'name is required' })
    }
    const trimmedNumber = typeof number === 'string' ? number.trim() : String(number ?? '').trim()
    const trimmedAddress = typeof address === 'string' ? address.trim() : ''
    const db = readDb(dbPath)
    const person = {
      id: nextId(db),
      name: trimmedName,
      number: trimmedNumber,
      address: trimmedAddress,
    }
    db.persons.push(person)
    writeDb(db, dbPath)
    return res.status(201).json(person)
  })

  // 2.15: PUT replaces the number (and the address) of an existing person.
  router.put('/persons/:id', (req, res) => {
    const db = readDb(dbPath)
    const person = db.persons.find((p) => String(p.id) === String(req.params.id))
    if (!person) {
      return res.status(404).json({ error: 'person not found' })
    }
    const { name, number, address } = req.body || {}
    if (name !== undefined) {
      const trimmedName = typeof name === 'string' ? name.trim() : ''
      if (!trimmedName) {
        return res.status(400).json({ error: 'name must not be empty' })
      }
      person.name = trimmedName
    }
    if (number !== undefined) {
      person.number = typeof number === 'string' ? number.trim() : String(number ?? '').trim()
    }
    if (address !== undefined) {
      person.address = typeof address === 'string' ? address.trim() : ''
    }
    writeDb(db, dbPath)
    return res.json(person)
  })

  // 2.14: DELETE removes the entry. No body in the request.
  router.delete('/persons/:id', (req, res) => {
    const db = readDb(dbPath)
    const before = db.persons.length
    db.persons = db.persons.filter((p) => String(p.id) !== String(req.params.id))
    if (db.persons.length === before) {
      return res.status(404).json({ error: 'person not found' })
    }
    writeDb(db, dbPath)
    return res.status(204).end()
  })

  return router
}
