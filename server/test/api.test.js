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

describe('Phonebook API (2.12 to 2.17)', () => {
  it('GET /api/persons returns the list', async () => {
    const res = await request(app).get('/api/persons')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].name).toBe('Arto Hellas')
  })

  it('POST /api/persons creates a person and persists it', async () => {
    const res = await request(app).post('/api/persons').send({ name: 'Mary Louder', number: '040-7654321' })
    expect(res.status).toBe(201)
    expect(res.body.id).toBe(2)

    const after = await request(app).get('/api/persons')
    expect(after.body).toHaveLength(2)
  })

  it('POST /api/persons without a name answers 400', async () => {
    const res = await request(app).post('/api/persons').send({ number: '040-1' })
    expect(res.status).toBe(400)
  })

  it('POST /api/persons with whitespace-only name answers 400 and trims valid input', async () => {
    const bad = await request(app).post('/api/persons').send({ name: '   ', number: '040-1' })
    expect(bad.status).toBe(400)

    const ok = await request(app).post('/api/persons').send({ name: '  Ada Lovelace  ', number: '  040-222  ' })
    expect(ok.status).toBe(201)
    expect(ok.body.name).toBe('Ada Lovelace')
    expect(ok.body.number).toBe('040-222')
  })

  it('PUT /api/persons/:id replaces the number (2.15)', async () => {
    const res = await request(app).put('/api/persons/1').send({ number: '040-9999999' })
    expect(res.status).toBe(200)
    expect(res.body.number).toBe('040-9999999')
  })

  it('PUT on a non-existent id answers 404 (2.17)', async () => {
    const res = await request(app).put('/api/persons/999').send({ number: '040-1' })
    expect(res.status).toBe(404)
  })

  it('DELETE /api/persons/:id removes the entry (2.14)', async () => {
    const res = await request(app).delete('/api/persons/1')
    expect(res.status).toBe(204)

    const after = await request(app).get('/api/persons')
    expect(after.body).toHaveLength(0)
  })

  it('DELETE on a non-existent id answers 404 (2.17)', async () => {
    const res = await request(app).delete('/api/persons/999')
    expect(res.status).toBe(404)
  })

  it('returns JSON 400 on malformed JSON and JSON 404 on unknown /api routes', async () => {
    const badJson = await request(app)
      .post('/api/persons')
      .set('Content-Type', 'application/json')
      .send('{bad json')
    expect(badJson.status).toBe(400)
    expect(badJson.body.error).toBe('invalid JSON payload')

    const missing = await request(app).get('/api/does-not-exist')
    expect(missing.status).toBe(404)
    expect(missing.body.error).toBe('unknown endpoint')
  })

  it('GET /healthz answers 200', async () => {
    const res = await request(app).get('/healthz')
    expect(res.status).toBe(200)
  })
})
