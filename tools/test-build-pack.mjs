import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// A build writes the missing list of the version it reads, and leaves the lists of other versions alone.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-build-'))
try {
  fs.cpSync(path.join(root, 'tools'), path.join(temp, 'tools'), { recursive: true })
  fs.cpSync(path.join(root, 'sources'), path.join(temp, 'sources'), { recursive: true })
  const script = fs.readFileSync(path.join(temp, 'tools', 'build-pack.mjs'), 'utf8')
  const version = script.match(/'en-([\d.]+)\.json'/)?.[1]
  assert.ok(version, 'build-pack.mjs names the English catalog it reads')
  const sources = path.join(temp, 'sources')
  const lists = fs.readdirSync(sources).filter(name => /^missing-[\d.]+\.txt$/.test(name))
  const current = `missing-${version}.txt`
  const marker = 'left over from an earlier build\n'
  for (const name of new Set([...lists, current])) fs.writeFileSync(path.join(sources, name), marker)
  execFileSync(process.execPath, [path.join(temp, 'tools', 'build-pack.mjs')], { cwd: temp, stdio: 'pipe' })
  assert.notEqual(fs.readFileSync(path.join(sources, current), 'utf8'), marker, `${current} is written by the build`)
  for (const name of lists.filter(name => name !== current)) {
    assert.equal(fs.readFileSync(path.join(sources, name), 'utf8'), marker, `${name} must remain unchanged`)
  }
  assert.ok(fs.existsSync(path.join(temp, 'locales', 'vi.json')))
  console.log('versioned missing list: ok')
} finally {
  fs.rmSync(temp, { recursive: true, force: true })
}
