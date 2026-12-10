import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { createApp } from '../src/app.js'

let dbPath
let app

beforeEach(() => {
  dbPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fso-p2-')), 'db.json')
  fs.writeFileSync(
    dbPath,
    JSON.stringify({ persons: [{ id: 1, name: 'Arto Hellas', number: '040-1234567', address: 'Katu 42' }], nextId: 2 }),
    'utf-8'
  )
  app = createApp({ dbPath })
})

afterEach(() => {
  fs.rmSync(path.dirname(dbPath), { recursive: true, force: true })
})

describe('API de la agenda telefonica (2.12 a 2.17)', () => {
  it('GET /api/persons devuelve la lista', async () => {
    const res = await request(app).get('/api/persons')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].name).toBe('Arto Hellas')
  })

  it('POST /api/persons crea una persona y la persiste', async () => {
    const res = await request(app).post('/api/persons').send({ name: 'Mary Louder', number: '040-7654321' })
    expect(res.status).toBe(201)
    expect(res.body.id).toBe(2)

    const after = await request(app).get('/api/persons')
    expect(after.body).toHaveLength(2)
  })

  it('POST /api/persons sin nombre responde 400', async () => {
    const res = await request(app).post('/api/persons').send({ number: '040-1' })
    expect(res.status).toBe(400)
  })

  it('PUT /api/persons/:id reemplaza el numero (2.15)', async () => {
    const res = await request(app).put('/api/persons/1').send({ number: '040-9999999' })
    expect(res.status).toBe(200)
    expect(res.body.number).toBe('040-9999999')
  })

  it('PUT sobre un id inexistente responde 404 (2.17)', async () => {
    const res = await request(app).put('/api/persons/999').send({ number: '040-1' })
    expect(res.status).toBe(404)
  })

  it('DELETE /api/persons/:id elimina la entrada (2.14)', async () => {
    const res = await request(app).delete('/api/persons/1')
    expect(res.status).toBe(204)

    const after = await request(app).get('/api/persons')
    expect(after.body).toHaveLength(0)
  })

  it('DELETE sobre un id inexistente responde 404 (2.17)', async () => {
    const res = await request(app).delete('/api/persons/999')
    expect(res.status).toBe(404)
  })

  it('GET /healthz responde 200', async () => {
    const res = await request(app).get('/healthz')
    expect(res.status).toBe(200)
  })
})
