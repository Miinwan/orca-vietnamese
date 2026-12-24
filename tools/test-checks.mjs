import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-checks-'))
const file = (...parts) => path.join(temp, ...parts)
const readJson = name => JSON.parse(fs.readFileSync(name, 'utf8'))
const writeJson = (name, value) => fs.writeFileSync(name, JSON.stringify(value))
const node = (script, ...args) => spawnSync(process.execPath, [file('tools', script), ...args], { encoding: 'utf8' })
try {
  for (const dir of ['tools', 'sources', 'locales']) fs.cpSync(path.join(root, dir), file(dir), { recursive: true })
  const catalog = fs.readFileSync(file('tools', 'main-catalog-keys.json'), 'utf8').match(/en-[\d.]+\.json/)[0]
  const english = readJson(file('sources', catalog))
  english.test = { long: 'Later', bidi: 'Clear' }
  writeJson(file('sources', catalog), english)

  // check-review reports what the build would drop, so no string silently stays in English.
  const review = file('tools', 'review', 'update-test.json')
  writeJson(review, { 'test.long': 'x'.repeat(65), 'test.bidi': 'X\u202eóa' })
  assert.equal(JSON.parse(node('build-pack.mjs').stdout).invalid, 2)
  const checked = node('check-review.mjs', review)
  assert.equal(checked.status, 1, checked.stdout)
  assert.match(checked.stdout, /test\.long: longer than 64 characters/)
  assert.match(checked.stdout, /test\.bidi: control or bidi character/)
  console.log('check-review matches the build: ok')
} finally {
  fs.rmSync(temp, { recursive: true, force: true })
}
