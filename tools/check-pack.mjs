#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { englishFile, flatten, hasForbiddenCharacter, lengthLimit, readJson, root, samePlaceholders } from './catalog.mjs'
import { isProtectedKey } from './protected-keys.mjs'

const en = readJson('sources', englishFile)
const catalogPath = path.join(root, 'locales/vi.json')
const raw = fs.readFileSync(catalogPath)
if (raw.byteLength > 5 * 1024 * 1024) throw new Error('Catalog is larger than 5 MB')
const vi = JSON.parse(raw.toString('utf8'))
const manifest = readJson('orca-plugin.json')

if (manifest.contributes?.languagePacks?.[0]?.locale !== 'vi' ||
    manifest.contributes.languagePacks[0].path !== 'locales/vi.json') {
  throw new Error('Manifest does not point to locales/vi.json')
}
const displayName = manifest.contributes.languagePacks[0].displayName
if (displayName !== undefined &&
    (typeof displayName !== 'string' || !displayName.trim() || displayName.trim().length > 80)) {
  throw new Error('displayName must be a string of 1 to 80 characters')
}

let entries = 0
let translated = 0
function walk(current, source, prefix = '', depth = 0) {
  if (depth > 16) throw new Error(`Too deep: ${prefix}`)
  for (const [key, value] of Object.entries(current)) {
    entries++
    if (!key || key.length > 128 || /[.\x00-\x1f]/.test(key) ||
        ['__proto__', 'prototype', 'constructor'].includes(key)) {
      throw new Error(`Invalid key: ${prefix}.${key}`)
    }
    const location = prefix ? `${prefix}.${key}` : key
    const english = source?.[key]
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      walk(value, english, location, depth + 1)
      continue
    }
    if (typeof value !== 'string' || !value.trim() || value.length > 8192 ||
        typeof english !== 'string') throw new Error(`Invalid value: ${location}`)
    if (isProtectedKey(location)) {
      throw new Error(`Protected key: ${location}`)
    }
    if (hasForbiddenCharacter(value)) throw new Error(`Control or bidi character: ${location}`)
    if (value.includes('\n') && !english.includes('\n')) throw new Error(`Adds a line break: ${location}`)
    if (value.length > lengthLimit(english)) throw new Error(`Longer than ${lengthLimit(english)} characters: ${location}`)
    if (!samePlaceholders(english, value)) throw new Error(`Sai placeholder: ${location}`)
    translated++
  }
}
walk(vi, en)
// Orca 1.4.315 allows at most 50,000 entries, nested nodes included
if (entries > 50000) throw new Error(`More than 50,000 entries: ${entries}`)

// Coverage the way Orca counts it: whole percent of the non-empty, unprotected English strings
const flatEn = flatten(en)
const flatVi = flatten(vi)
function coverage(keys) {
  const strings = keys.filter(key => typeof flatEn[key] === 'string' && flatEn[key].length > 0 && !isProtectedKey(key))
  const done = strings.filter(key => typeof flatVi[key] === 'string').length
  return { strings: strings.length, translated: done, coverage: Math.floor(done / strings.length * 100) }
}
// Orca offers the pack only at 80% of the catalog its main process bundles (see tools/main-catalog-keys.mjs).
// From Orca 1.4.311 that is the whole English catalog, recorded as "full".
const mainCatalog = readJson('tools', 'main-catalog-keys.json')
const mainKeys = mainCatalog.keys === 'full' ? Object.keys(flatEn) : mainCatalog.keys
const unknown = mainKeys.filter(key => typeof flatEn[key] !== 'string')
if (unknown.length) throw new Error(`Main catalog keys missing from the English source: ${unknown.slice(0, 5).join(', ')}`)
const main = coverage(mainKeys)
if (main.coverage < 80) throw new Error(`Main catalog coverage is ${main.coverage}%, Orca needs 80% to offer the pack`)
console.log(JSON.stringify({
  translated, catalogEntries: entries, maxEntries: 50000, displayName: displayName ?? null,
  mainCatalog: { orca: mainCatalog.orca, full: mainCatalog.keys === 'full', ...main },
  fullCatalog: coverage(Object.keys(flatEn))
}, null, 2))
