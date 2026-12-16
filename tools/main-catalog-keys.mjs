#!/usr/bin/env node
// Write tools/main-catalog-keys.json: the keys of the English catalog that Orca's main
// process bundles. Orca offers a language pack only when it covers at least 80% of this
// catalog, so check-pack.mjs reports coverage against it.
// From Orca 1.4.311 the main process loads the whole English catalog from a JSON file
// (out/main/chunks/en-*.json in app.asar.unpacked) and measures coverage on all of it.
// Orca 1.4.291 inlines a smaller catalog as object literals in a main chunk inside app.asar,
// so this script reads the archive, evaluates the literals alone and keeps the catalog that
// matches the English source. Up to Orca 1.4.272 that catalog is its own chunk (en-*.js).
// Usage: node tools/main-catalog-keys.mjs [path to Orca.app or its resources folder]
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const app = path.resolve(process.argv[2] || '/Applications/Orca.app')
const resources = [path.join(app, 'Contents', 'Resources'), app]
  .find(dir => fs.existsSync(path.join(dir, 'app.asar.unpacked', 'out', 'package.json')))
if (!resources) throw new Error(`No app.asar.unpacked/out under ${app}`)
const out = path.join(resources, 'app.asar.unpacked', 'out')
const { version } = JSON.parse(fs.readFileSync(path.join(out, 'package.json'), 'utf8'))

function flatten(node, prefix = '', keys = {}) {
  for (const [key, value] of Object.entries(node)) {
    const name = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object') flatten(value, name, keys)
    else if (typeof value === 'string') keys[name] = value
  }
  return keys
}

// Packed files of an asar archive under out/main, as [path, read()]
function* packedMainScripts(archive) {
  const fd = fs.openSync(archive, 'r')
  const head = Buffer.alloc(16)
  fs.readSync(fd, head, 0, 16, 0)
  const json = Buffer.alloc(head.readUInt32LE(12))
  fs.readSync(fd, json, 0, json.length, 16)
  const base = 8 + head.readUInt32LE(4)
  const stack = [[JSON.parse(json.toString('utf8')), '']]
  while (stack.length) {
    const [node, prefix] = stack.pop()
    for (const [name, entry] of Object.entries(node.files)) {
      const file = prefix ? `${prefix}/${name}` : name
      if (entry.files) stack.push([entry, file])
      else if (!entry.unpacked && /^out\/main\/.*\.js$/.test(file)) {
        yield [file, () => {
          const data = Buffer.alloc(entry.size)
          fs.readSync(fd, data, 0, entry.size, base + Number(entry.offset))
          return data.toString('utf8')
        }]
      }
    }
  }
}

// Catalogs inlined as `a={...},b=JSON.parse(`...`),root={menu:a,tray:b,...}`
function inlineCatalogs(source) {
  const found = []
  for (const match of source.matchAll(/([\w$]+)=\{((?:[\w$]+:[\w$]+,)+[\w$]+:[\w$]+)\}/g)) {
    if (!/(?:^|,)menu:/.test(match[2]) || !/(?:^|,)tray:/.test(match[2])) continue
    const members = match[2].split(',').map(pair => pair.split(':')[1])
    const starts = members.map(name => source.lastIndexOf(`,${name}=`, match.index) + 1)
    if (starts.some(index => index < 1)) continue
    const literals = source.slice(Math.min(...starts), match.index + match[0].length)
    try {
      found.push(vm.runInNewContext(`var ${literals};${match[1]}`, Object.create(null), { timeout: 5000 }))
    } catch {}
  }
  return found
}

const enName = fs.readFileSync(path.join(root, 'tools', 'build-pack.mjs'), 'utf8').match(/'(en-[\d.]+\.json)'/)?.[1]
const english = flatten(JSON.parse(fs.readFileSync(path.join(root, 'sources', enName), 'utf8')))
let chunk
let catalog
const chunks = path.join(out, 'main', 'chunks')
const listing = fs.existsSync(chunks) ? fs.readdirSync(chunks) : []
const jsonCatalogs = listing.filter(name => /^en-[\w-]+\.json$/.test(name))
const separate = listing.filter(name => /^en-[\w-]+\.js$/.test(name))
if (jsonCatalogs.length === 1) {
  catalog = JSON.parse(fs.readFileSync(path.join(chunks, jsonCatalogs[0]), 'utf8'))
  chunk = jsonCatalogs[0]
} else if (separate.length === 1) {
  const loaded = createRequire(import.meta.url)(path.join(chunks, separate[0]))
  catalog = loaded.default ?? loaded
  chunk = separate[0]
} else {
  let best = 0
  for (const [file, read] of packedMainScripts(path.join(resources, 'app.asar'))) {
    const source = read()
    if (!source.includes('checkForUpdates:')) continue
    for (const candidate of inlineCatalogs(source)) {
      const strings = Object.entries(flatten(candidate))
      const same = strings.filter(([key, value]) => english[key] === value).length
      // The bundle also carries other locales; the English one matches the source catalog
      if (same > best && same >= strings.length * 0.95) { best = same; catalog = candidate; chunk = path.basename(file) }
    }
  }
  if (!catalog) throw new Error(`No English catalog found in ${path.join(resources, 'app.asar')}`)
}

const strings = flatten(catalog)
const keys = Object.keys(strings)
const target = path.join(root, 'tools', 'main-catalog-keys.json')
// When Orca measures the whole catalog and it matches the English source, record that instead of
// repeating every key; check-pack.mjs then counts all keys of the source.
const full = keys.length === Object.keys(english).length && keys.every(key => english[key] === strings[key])
const note = 'Keys of the English catalog in Orca\'s main process bundle, or "full" when Orca uses the whole ' +
  `catalog of sources/${enName}. ` +
  'Orca offers a language pack only when it covers at least 80% of these strings, protected keys excluded. ' +
  'Regenerate with node tools/main-catalog-keys.mjs for each Orca release.'
fs.writeFileSync(target, JSON.stringify(full ? { _note: note, orca: version, keys: 'full' } : { _note: note, orca: version, keys }, null, 1) + '\n')
console.log(JSON.stringify({ orca: version, chunk, keys: keys.length, full }))
