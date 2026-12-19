// Reproducible verification of the delivery, without depending on GitHub Actions.
//
//   node verify.mjs
//
// It runs, in order and stopping at the first failure:
//   1. npm test          (the three apps and the server)
//   2. npm run build     (the three frontends)
//   3. docker build      (multi-stage image)
//   4. docker run        (container on a free port)
//   5. HTTP probes       (/healthz, /api/persons and the three apps)
//
// It exits with code 0 only if everything passes.
import { spawnSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const PORT = Number(process.env.VERIFY_PORT || 3011)
const IMAGE = 'fullstack-open-part2:1.0.0'
const CONTAINER = 'fso-part2-verify'

const green = (s) => `\u001b[32m${s}\u001b[0m`
const red = (s) => `\u001b[31m${s}\u001b[0m`
const bold = (s) => `\u001b[1m${s}\u001b[0m`

function execStep(command, args, options = {}) {
  if (process.platform === 'win32' && command === 'npm') {
    return spawnSync('cmd.exe', ['/d', '/c', 'npm', ...args], options)
  }
  return spawnSync(command, args, options)
}

function run(label, command, args) {
  process.stdout.write(`${bold('>')} ${label}\n`)
  const r = execStep(command, args, { stdio: 'inherit' })
  if (r.error) {
    console.error(red(`FAILED: ${label} (${r.error.message})`))
    process.exit(1)
  }
  if (r.status !== 0) {
    console.error(red(`FAILED: ${label} (exit ${r.status})`))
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
      // the container is not listening yet
    }
    await sleep(1000)
  }
  return null
}

async function probe(label, url) {
  const res = await waitForHttp(url)
  if (!res) {
    console.error(red(`FAILED: ${label} -> ${url} does not answer 200`))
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
    await probe('countries', `http://127.0.0.1:${PORT}/countries/`)
  } finally {
    spawnSync('docker', ['rm', '-f', CONTAINER], { stdio: 'ignore' })
  }

  console.log(green(bold('\nVERIFICATION COMPLETE: tests + build + image + container + HTTP probes')))
}

main().catch((err) => {
  console.error(red(`FAILED: ${err.message}`))
  process.exit(1)
})
