// App factory: the routes and the static files are mounted here, and index.js only
// starts it. This way the tests can mount the app without opening a port.
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { createApiRouter } from './api.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const STATIC_ROOT = path.join(HERE, '..', '..', 'apps')

export function createApp({ dbPath } = {}) {
  const app = express()
  app.use(express.json())

  app.get('/healthz', (req, res) => {
    res.type('text/plain').send('ok\n')
  })

  app.use('/api', createApiRouter({ dbPath }))
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'unknown endpoint' })
  })

  // Frontend construido: cada app en su prefijo.
  const apps = {
    '/course-info': path.join(STATIC_ROOT, 'course-info', 'dist'),
    '/phonebook': path.join(STATIC_ROOT, 'phonebook', 'dist'),
    '/countries': path.join(STATIC_ROOT, 'countries', 'dist'),
  }
  for (const [prefix, dir] of Object.entries(apps)) {
    if (!fs.existsSync(dir)) continue
    app.use(prefix, express.static(dir))
    // No fallback route for the client side here, and that is on purpose:
    // the applications of this part have no client side routes, so every path
    // that is not the application itself is a path that does not exist.
  }

  app.get('/', (req, res) => {
    res.type('text/plain').send('Full Stack Open - Part 2\n')
  })

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'invalid JSON payload' })
    }
    return res.status(500).json({ error: 'internal server error' })
  })

  return app
}
