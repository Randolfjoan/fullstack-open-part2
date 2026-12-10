// Verificacion reproducible de la entrega, sin depender de GitHub Actions.
//
//   node verify.mjs
//
// Hace, en orden y con corte en el primer fallo:
//   1. npm test          (las tres apps y el servidor)
//   2. npm run build     (los dos frontends)
//   3. docker build      (imagen multi-stage)
//   4. docker run        (contenedor en un puerto libre)
//   5. sondas HTTP       (/healthz, /api/persons y las dos apps)
//
// Sale con codigo 0 solo si todo pasa.
import { spawnSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const PORT = Number(process.env.VERIFY_PORT || 3011)
const IMAGE = 'fullstack-open-part2:1.0.0'
const CONTAINER = 'fso-part2-verify'

const green = (s) => `\u001b[32m${s}\u001b[0m`
const red = (s) => `\u001b[31m${s}\u001b[0m`
const bold = (s) => `\u001b[1m${s}\u001b[0m`

function run(label, command, args) {
  process.stdout.write(`${bold('>')} ${label}\n`)
  const r = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' })
  if (r.status !== 0) {
    console.error(red(`FALLO: ${label} (exit ${r.status})`))
    process.exit(1)
  }
  console.log(green(`OK: ${label}`))
}

async function waitForHttp(url, attempts = 25) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url)
      if (res.ok) return res
    } catch {
      // el contenedor aun no escucha
    }
    await sleep(1000)
  }
  return null
}

async function probe(label, url) {
  const res = await waitForHttp(url)
  if (!res) {
    console.error(red(`FALLO: ${label} -> ${url} no responde 200`))
    process.exit(1)
  }
  console.log(green(`OK: ${label} -> ${url} (${res.status})`))
}

async function main() {
  run('tests', 'npm', ['test'])
  run('build', 'npm', ['run', 'build'])
  run('docker build', 'docker', ['build', '-t', IMAGE, '.'])

  spawnSync('docker', ['rm', '-f', CONTAINER], { stdio: 'ignore' })
  run('docker run', 'docker', [
    'run', '-d', '--name', CONTAINER, '-p', `${PORT}:3001`, IMAGE
  ])

  try {
    await probe('healthz', `http://127.0.0.1:${PORT}/healthz`)
    await probe('api persons', `http://127.0.0.1:${PORT}/api/persons`)
    await probe('course-info', `http://127.0.0.1:${PORT}/course-info/`)
    await probe('phonebook', `http://127.0.0.1:${PORT}/phonebook/`)
  } finally {
    spawnSync('docker', ['rm', '-f', CONTAINER], { stdio: 'ignore' })
  }

  console.log(green(bold('\nVERIFICACION COMPLETA: tests + build + imagen + contenedor + sondas HTTP')))
}

main().catch((err) => {
  console.error(red(`FALLO: ${err.message}`))
  process.exit(1)
})
