// API REST de la agenda telefonica.
//
// Exercicios 2.12 a 2.17: los numeros se guardan en el servidor, el borrado
// es un DELETE, la actualizacion de un numero existente es un PUT, y una
// peticion a un recurso inexistente responde 404 (lo que el frontend debe
// traducir en un mensaje de error, no en una excepcion sin capturar).
import { Router } from 'express'

import { nextId, readDb, writeDb } from './db.js'

export function createApiRouter({ dbPath } = {}) {
  const router = Router()

  router.get('/persons', (req, res) => {
    res.json(readDb(dbPath).persons)
  })

  router.post('/persons', (req, res) => {
    const { name, number, address = '' } = req.body || {}
    if (!name) {
      return res.status(400).json({ error: 'name is required' })
    }
    const db = readDb(dbPath)
    const person = { id: nextId(db), name, number: number || '', address }
    db.persons.push(person)
    writeDb(db, dbPath)
    return res.status(201).json(person)
  })

  // 2.15: PUT reemplaza el numero (y la direccion) de una persona existente.
  router.put('/persons/:id', (req, res) => {
    const db = readDb(dbPath)
    const person = db.persons.find((p) => String(p.id) === String(req.params.id))
    if (!person) {
      return res.status(404).json({ error: 'person not found' })
    }
    const { name, number, address } = req.body || {}
    if (name !== undefined) person.name = name
    if (number !== undefined) person.number = number
    if (address !== undefined) person.address = address
    writeDb(db, dbPath)
    return res.json(person)
  })

  // 2.14: DELETE elimina la entrada. Sin cuerpo en la peticion.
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
