import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-build-'))
try {
  fs.cpSync(path.join(root, 'tools'), path.join(temp, 'tools'), { recursive: true })
  fs.cpSync(path.join(root, 'sources'), path.join(temp, 'sources'), { recursive: true })
  const oldFile = path.join(temp, 'sources', 'missing-1.4.256.txt')
  const old = fs.readFileSync(oldFile, 'utf8')
  execFileSync(process.execPath, [path.join(temp, 'tools', 'build-pack.mjs')], { cwd: temp, stdio: 'pipe' })
  assert.equal(fs.readFileSync(oldFile, 'utf8'), old, 'historical missing list must remain unchanged')
  assert.ok(fs.existsSync(path.join(temp, 'sources', 'missing-1.4.272.txt')))
  assert.ok(fs.existsSync(path.join(temp, 'locales', 'vi.json')))
  console.log('versioned missing list: ok')
} finally {
  fs.rmSync(temp, { recursive: true, force: true })
}
