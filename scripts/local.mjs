#!/usr/bin/env node
/**
 * Run the whole site on this computer with one command:
 *
 *   npm run local         website + local Firebase (Auth, Firestore, Storage) with sample data
 *   npm run local:phone   the same, and also reachable from a phone or tablet on the same Wi-Fi
 *
 * Data you add (products, orders, settings) is saved in ./emulator-data when you stop with Ctrl+C,
 * and loaded again next time. Delete that folder to start fresh with the sample data.
 * Nothing here touches a real Firebase project.
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PHONE = process.argv.includes('--phone')
const PROJECT = 'demo-rang-o-dastakari'
const DATA_DIR = 'emulator-data'
const bin = {
  firebase: join(root, 'node_modules', 'firebase-tools', 'lib', 'bin', 'firebase.js'),
  vite: join(root, 'node_modules', 'vite', 'bin', 'vite.js'),
}

const say = (msg = '') => console.log(msg)
const fail = (msg) => {
  console.error(`\n✖ ${msg}\n`)
  process.exit(1)
}

// 1. Requirements -----------------------------------------------------------------------------
if (!existsSync(bin.firebase) || !existsSync(bin.vite)) fail('Packages are not installed yet. Run "npm install" first, then try again.')

const java = spawnSync('java', ['-version'], { encoding: 'utf8' })
if (java.error || java.status !== 0) {
  fail(
    'Java is not installed. The local Firebase emulators need Java 21 or newer.\n' +
      '  Download "Temurin 21 (LTS)" from https://adoptium.net, install it,\n' +
      '  then close and reopen VS Code and run "npm run local" again.',
  )
}
const javaVersion = Number((`${java.stderr}${java.stdout}`.match(/version "(\d+)/) || [])[1] || 0)
if (javaVersion && javaVersion < 21) fail(`Java ${javaVersion} is installed, but the emulators need Java 21 or newer. Install "Temurin 21 (LTS)" from https://adoptium.net.`)

// 2. Emulator config (phone mode listens on the network, not just this computer) -------------------
let configArgs = []
if (PHONE) {
  const config = JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8'))
  for (const value of Object.values(config.emulators)) {
    if (value && typeof value === 'object' && 'host' in value) value.host = '0.0.0.0'
  }
  writeFileSync(join(root, 'firebase.phone.json'), `${JSON.stringify(config, null, 2)}\n`)
  configArgs = ['--config', 'firebase.phone.json']
}

// 3. Start everything ---------------------------------------------------------------------------
const children = []
const run = (args, stdio) => {
  const child = spawn(process.execPath, args, { cwd: root, stdio })
  children.push(child)
  return child
}

const hasData = existsSync(join(root, DATA_DIR))
say(hasData ? '• Loading your saved local data…' : '• First run: starting with the sample catalogue…')
say('• Starting local Firebase (takes about 20 seconds)…')

const emulators = run(
  [bin.firebase, 'emulators:start', '--project', PROJECT, ...configArgs, ...(hasData ? ['--import', DATA_DIR] : []), '--export-on-exit', DATA_DIR],
  ['ignore', 'pipe', 'pipe'],
)
let emulatorLog = ''
emulators.stdout.on('data', (d) => { emulatorLog += d })
emulators.stderr.on('data', (d) => { emulatorLog += d })
emulators.on('exit', (code) => {
  if (!stopping) {
    console.error(emulatorLog.split('\n').slice(-25).join('\n'))
    fail(`Local Firebase stopped unexpectedly (code ${code}). If a port is busy, close other copies of the site and try again.`)
  }
})

async function waitForEmulators(timeoutMs = 120000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    if (emulatorLog.includes('All emulators ready')) return
    await new Promise((r) => setTimeout(r, 500))
  }
  console.error(emulatorLog.split('\n').slice(-25).join('\n'))
  fail('Local Firebase did not start within 2 minutes.')
}

function lanAddress() {
  for (const list of Object.values(networkInterfaces())) {
    for (const net of list || []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) return net.address
    }
  }
  return null
}

let stopping = false
async function stop(signal) {
  if (stopping) return
  stopping = true
  say('\n• Stopping and saving your local data… (wait a few seconds)')
  const exited = (c) => new Promise((r) => (c.exitCode !== null ? r() : c.once('exit', r)))
  const timer = setTimeout(() => children.forEach((c) => c.exitCode === null && c.kill('SIGKILL')), 30000)
  children.filter((c) => c !== emulators).forEach((c) => c.exitCode === null && c.kill())
  // Ctrl+C in the terminal already reaches the emulators, and a second Ctrl+C would make them quit
  // without saving. Only signal them ourselves when we were stopped some other way.
  if (signal !== 'SIGINT' && emulators.exitCode === null) emulators.kill('SIGINT')
  await Promise.all(children.map(exited))
  clearTimeout(timer)
  say('• Saved. Bye!')
  process.exit(0)
}
process.on('SIGINT', () => stop('SIGINT'))
process.on('SIGTERM', () => stop('SIGTERM'))

await waitForEmulators()

// Sample data on the first run (the seed script skips anything that already exists).
const seed = spawnSync(process.execPath, [join(root, 'scripts', 'seed.mjs'), '--emulator'], { cwd: root, encoding: 'utf8' })
if (seed.status !== 0) {
  console.error(seed.stdout, seed.stderr)
  fail('Could not load the sample data.')
}

const site = run([bin.vite, '--mode', 'emulator', '--port', '5173', '--strictPort', ...(PHONE ? ['--host'] : [])], ['ignore', 'ignore', 'inherit'])
site.on('exit', (code) => { if (!stopping) fail(`The website stopped (code ${code}). Is port 5173 already in use by another copy?`) })

const ip = PHONE ? lanAddress() : null
say(`
────────────────────────────────────────────────────────────
  CROCHÉA is running

  Website        http://localhost:5173
  Owner login    http://localhost:5173/admin/login${ip ? `

  On your phone (same Wi-Fi)
  Website        http://${ip}:5173
  Owner login    http://${ip}:5173/admin/login` : ''}

  Owner (admin)  admin@rangodastakari.test / Admin#12345
  Customer       customer@rangodastakari.test / Customer#12345
  Seller         seller@rangodastakari.test / Seller#12345

  Local data viewer  http://localhost:4000
  Stop: press Ctrl+C in this terminal (your data is saved)
────────────────────────────────────────────────────────────
`)
if (PHONE && !ip) say('  (Could not find this computer\'s Wi-Fi address. Check that Wi-Fi is connected.)\n')
if (PHONE) say('  If Windows asks to allow Node.js or Java on the network, choose "Private networks" and Allow.\n')
