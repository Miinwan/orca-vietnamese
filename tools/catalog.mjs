// Shared by the build and check scripts: reading catalogs, and the rules a translation must meet.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const readJson = (...parts) => JSON.parse(fs.readFileSync(path.join(root, ...parts), 'utf8'))

// build-pack.mjs names the English catalog of the current Orca release; every other script follows it.
export const englishFile = fs.readFileSync(path.join(root, 'tools', 'build-pack.mjs'), 'utf8').match(/'(en-[\d.]+\.json)'/)[1]
export function flatten(o, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(o)) {
    const name = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) flatten(value, name, out)
    else out[name] = value
  }
  return out
}

// Single braces also cover shortcut placeholders such as {terminal.splitRight}
const placeholder = /\{\{\s*[\w.]+\s*\}\}|\{[a-zA-Z][\w.]*\}/g
const protectedToken = /`[^`]+`|https?:\/\/[^\s)]+|\/[a-z][\w-]*(?:\s|$)|<\/?[a-z][^>]*>/gi
const keepTerms = [
  /\bOrca\b/i, /\bClaude\b/i, /\bCodex\b/i, /\bGemini\b/i,
  /\bAntigravity\b/i, /\bGit\b/i, /\bSSH\b/i, /\bMCP\b/i,
  /\bworktrees?\b/i, /\bbranch(?:es)?\b/i, /\bcommits?\b/i,
  /\bterminals?\b/i, /\bupstream\b/i, /\bfork\b/i,
  /\brebase\b/i, /\borigin\b/i, /\bstag(?:e|ed|ing)\b/i,
  /\bcheckout\b/i
]
// String rules from shared/plugins/languages/plugin-translation-string-policy.js in Orca 1.4.315 (unchanged since 1.4.256):
// no control or bidi characters, no text longer than 4x the English (at least 64)
const forbidden = /[\x00-\x09\x0b-\x1f\x7f-\x9f\u2028\u2029\ufeff]|\p{Bidi_Control}/u
export const hasForbiddenCharacter = text => forbidden.test(text)
export const lengthLimit = english => Math.min(8192, Math.max(64, 4 * english.length))

const matches = (text, re, clean) => JSON.stringify([...text.matchAll(re)].map(x => clean(x[0])).sort())
const lineBreaks = text => text.match(/\n/g)?.length ?? 0

export function samePlaceholders(english, text) {
  const strip = token => token.replace(/\s+/g, '')
  return matches(english, placeholder, strip) === matches(text, placeholder, strip)
}

/** Reasons the build rejects `text` as the translation of `english`; empty when it is fine. */
export function translationProblems(english, text) {
  const problems = []
  const trim = token => token.trim()
  if (!samePlaceholders(english, text)) problems.push('sai placeholder')
  if (matches(english, protectedToken, trim) !== matches(text, protectedToken, trim)) {
    problems.push('protected tokens differ (`...`, URL, /command, HTML tag)')
  }
  if (lineBreaks(english) !== lineBreaks(text)) problems.push('line count differs')
  const lost = keepTerms.find(term => term.test(english) && !term.test(text))
  if (lost) problems.push(`missing kept term ${lost}`)
  if (hasForbiddenCharacter(text)) problems.push('control or bidi character')
  if (text.length > lengthLimit(english)) problems.push(`longer than ${lengthLimit(english)} characters`)
  return problems
}
