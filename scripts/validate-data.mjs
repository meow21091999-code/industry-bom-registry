#!/usr/bin/env node
/** Data contract check for src/data/industries/*.json.
 *  Run: npm run validate:data
 *  Exits non-zero on an error; warnings do not fail the build. */
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'src/data/industries')
const weights = JSON.parse(readFileSync(join(root, 'src/data/weights.json'), 'utf8'))
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))

const errors = []
const warnings = []
const slugs = new Set()
const industries = []

for (const file of files) {
  let data
  try {
    data = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  } catch (e) {
    errors.push(`${file}: invalid JSON — ${e.message}`)
    continue
  }
  const at = (msg) => `${file}: ${msg}`

  if (!data.slug) errors.push(at('missing "slug"'))
  else {
    if (data.slug !== file.replace(/\.json$/, '')) {
      errors.push(at(`slug "${data.slug}" must match the file name`))
    }
    if (slugs.has(data.slug)) errors.push(at(`duplicate slug "${data.slug}"`))
    slugs.add(data.slug)
  }

  for (const key of ['title', 'scope', 'sector', 'analysis_date', 'summary']) {
    if (!data[key]) errors.push(at(`missing "${key}"`))
  }
  if (!Array.isArray(data.metrics) || data.metrics.length === 0) errors.push(at('"metrics" must be a non-empty array'))
  if (!Array.isArray(data.nodes) || data.nodes.length === 0) errors.push(at('"nodes" must be a non-empty array'))

  const nodeIds = new Set()
  for (const n of data.nodes ?? []) {
    if (!n.id) errors.push(at('node without "id"'))
    if (nodeIds.has(n.id)) errors.push(at(`duplicate node id "${n.id}"`))
    nodeIds.add(n.id)
    if (!['high', 'med', 'low'].includes(n.priority)) {
      errors.push(at(`node "${n.id}": priority must be high | med | low`))
    }
    if (typeof n.level !== 'number') errors.push(at(`node "${n.id}": "level" must be a number`))
    for (const c of n.companies ?? []) {
      if (!c.name) errors.push(at(`node "${n.id}": company without "name"`))
      if (!['direct', 'indirect', 'supplier', 'conglomerate'].includes(c.exposure)) {
        errors.push(at(`company "${c.name}": exposure must be direct | indirect | supplier | conglomerate`))
      }
    }
    if ((n.companies ?? []).length === 0) warnings.push(at(`node "${n.id}" has no companies (renders as a gap)`))
  }

  for (const [id, score] of Object.entries(data.scores ?? {})) {
    const known = weights.categories.some((c) => c.id === id) || id === weights.risk.id
    if (!known) errors.push(at(`unknown score category "${id}"`))
    if (score !== null && (!Number.isInteger(score) || score < 1 || score > 5)) {
      errors.push(at(`score "${id}" must be an integer 1–5 or null`))
    }
  }
  for (const c of weights.categories) {
    if (data.scores?.[c.id] === undefined) warnings.push(at(`no score for "${c.id}" (shown as unscored)`))
  }

  if (data.matrix?.columns) {
    for (const col of data.matrix.columns) {
      if (!nodeIds.has(col.id)) errors.push(at(`matrix column "${col.id}" is not a node id`))
    }
    for (const row of data.matrix.rows ?? []) {
      for (const [k, v] of Object.entries(row.cells ?? {})) {
        if (!['D', 'I', 'S', 'C', '-'].includes(v)) errors.push(at(`matrix cell ${row.company}/${k} = "${v}" is invalid`))
      }
    }
  }

  if (data.diagram && !data.diagram.trim().startsWith('graph')) {
    warnings.push(at('"diagram" does not look like mermaid flowchart source'))
  }
  industries.push(data)
}

// cross-entry links
for (const ind of industries) {
  if (ind.derived_from && !slugs.has(ind.derived_from.slug)) {
    errors.push(`${ind.slug}: derived_from "${ind.derived_from.slug}" does not exist`)
  }
  for (const d of ind.drill_downs ?? []) {
    if (!slugs.has(d.slug)) warnings.push(`${ind.slug}: drill-down "${d.slug}" not written yet`)
  }
}

console.log(`checked ${files.length} industries · ${slugs.size} slugs`)
for (const w of warnings) console.log(`  warn  ${w}`)
for (const e of errors) console.log(`  ERROR ${e}`)
if (errors.length) {
  console.log(`\n${errors.length} error(s) — fix before shipping.`)
  process.exit(1)
}
console.log('data OK')
