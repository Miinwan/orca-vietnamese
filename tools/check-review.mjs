#!/usr/bin/env node
// Validate review files with the same rules as build-pack.mjs.
// Usage: node tools/check-review.mjs [tools/review/<name>.json ...]
// With no arguments, checks every file in tools/review and tools/overrides.json.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { flatten, translationProblems } from './catalog.mjs'
import { isProtectedKey } from './protected-keys.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const reviewDir = path.join(root, 'tools', 'review')
const files = process.argv.length > 2
  ? process.argv.slice(2)
  : [...fs.readdirSync(reviewDir).filter(name => name.endsWith('.json')).sort().map(name => path.join(reviewDir, name)),
     path.join(root, 'tools', 'overrides.json')]

const en = flatten(JSON.parse(fs.readFileSync(path.join(root, 'sources', 'en-1.4.315.json'), 'utf8')))
const keepPath = path.join(root, 'tools', 'keep-english.json')
const keepEnglish = fs.existsSync(keepPath) ? JSON.parse(fs.readFileSync(keepPath, 'utf8')).keys ?? {} : {}
let failed = false
for (const file of files) {
  const review = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'))
  const problems = []
  const warnings = { staleKeys: 0, protectedKeys: 0, keptEnglishKeys: 0 }
  let longLabels = 0
  for (const [key, text] of Object.entries(review)) {
    const original = en[key]
    const fail = reason => problems.push(`${key}: ${reason}`)
    // Keys Orca has removed do not affect the build, so they only warn
    if (typeof original !== 'string') { warnings.staleKeys++; continue }
    // build-pack skips protected and kept English keys, so they only warn
    if (isProtectedKey(key)) { warnings.protectedKeys++; continue }
    if (keepEnglish[key]?.en === original) { warnings.keptEnglishKeys++; continue }
    if (typeof text !== 'string' || !text.trim()) { fail('empty value'); continue }
    if (text !== text.normalize('NFC')) fail('not NFC normalized')
    const core = original.trim()
    if (text.trim() !== text) fail('leading or trailing whitespace (the build restores the original spacing)')
    translationProblems(core, text).forEach(fail)
    // The unified file may restore a proper name so Orca shows the English text
    if (text === core && !file.endsWith('unified.json')) fail('same as the source, add the key to tools/keep-english.json with a reason')
    if (core.length <= 24 && text.length > Math.max(core.length * 1.4, core.length + 6)) longLabels++
  }
  console.log(JSON.stringify({ file: path.relative(root, path.resolve(file)), keys: Object.keys(review).length, errors: problems.length, longLabels, ...warnings }))
  for (const line of problems.slice(0, 50)) console.log('ERROR ' + line)
  if (problems.length) failed = true
}
process.exit(failed ? 1 : 0)
