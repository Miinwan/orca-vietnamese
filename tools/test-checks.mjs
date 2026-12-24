import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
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
  for (const name of ['tools', 'sources', 'locales', 'orca-plugin.json']) fs.cpSync(path.join(root, name), file(name), { recursive: true })
  const catalog = fs.readFileSync(file('tools', 'main-catalog-keys.json'), 'utf8').match(/en-[\d.]+\.json/)[0]
  const english = readJson(file('sources', catalog))
  english.test = { long: 'Later', bidi: 'Clear', name: 'Linear' }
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

  // A name restored by unify-terms.py stays restored however often it runs.
  writeJson(review, { 'test.long': 'Để sau', 'test.bidi': 'Xóa', 'test.name': 'Tuyến tính' })
  node('build-pack.mjs')
  for (const round of [1, 2, 3]) {
    execFileSync('python3', [file('tools', 'unify-terms.py')], { stdio: 'pipe' })
    node('build-pack.mjs')
    assert.equal(readJson(file('locales', 'vi.json')).test.name, undefined, `round ${round}`)
  }
  console.log('repeated unify-terms runs are stable: ok')

  // A new Orca release needs one change in build-pack.mjs; every check then reads the new catalog.
  english.test = { one: 'Unassigned', two: 'Unassigned' }
  writeJson(file('sources', 'en-99.0.0.json'), english)
  writeJson(review, { 'test.one': 'Chưa phân', 'test.two': 'Chưa phân' })
  const build = file('tools', 'build-pack.mjs')
  fs.writeFileSync(build, fs.readFileSync(build, 'utf8').replace(`'${catalog}'`, "'en-99.0.0.json'"))
  node('build-pack.mjs')
  execFileSync('python3', [file('tools', 'unify-terms.py')], { stdio: 'pipe' })
  node('build-pack.mjs')
  assert.deepEqual(readJson(file('locales', 'vi.json')).test, { one: 'Chưa giao', two: 'Chưa giao' })
  const pack = node('check-pack.mjs')
  assert.equal(pack.status, 0, pack.stderr)
  assert.equal(JSON.parse(node('check-review.mjs', review).stdout).staleKeys, 0)
  console.log('one place names the English catalog: ok')
} finally {
  fs.rmSync(temp, { recursive: true, force: true })
}
