#!/usr/bin/env node
// Auto-generate MDX docs for any Typedoc entries not yet referenced in docs
// Outputs to docs/references/api/<typedoc-path>.mdx and creates an overview.mdx

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(path.join(__dirname, '..'))
const REPO_ROOT = ROOT
const TYPEDOC_DIR = path.join(REPO_ROOT, 'clerk-typedoc')
const DOCS_DIR = path.join(REPO_ROOT, 'docs')
const OUTPUT_BASE = path.join(DOCS_DIR, 'references', 'api')

async function* walk(dir) {
  const dirents = await fs.readdir(dir, { withFileTypes: true })
  for (const dirent of dirents) {
    const res = path.resolve(dir, dirent.name)
    if (dirent.isDirectory()) {
      yield* walk(res)
    } else {
      yield res
    }
  }
}

async function listMdxFiles(baseDir) {
  const results = []
  for await (const file of walk(baseDir)) {
    if (file.endsWith('.mdx')) {
      results.push(file)
    }
  }
  return results
}

function relFrom(base, file) {
  return file.replace(base + path.sep, '').replace(/\\/g, '/')
}

function titleCase(slug) {
  return slug
    .split(/[-_/]/)
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ')
}

function deriveUsageSnippet(typedocPath) {
  const parts = typedocPath.split('/')
  const category = parts[0]
  const baseName = parts[parts.length - 1]

  // Convert kebab-case to camelCase for function/identifier guess
  const identifier = baseName
    .split('-')
    .map((s, i) => (i === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1)))
    .join('')

  if (category === 'clerk-react') {
    if (baseName.startsWith('use-')) {
      const hookName = baseName
        .split('-')
        .map((s, i) => (i === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1)))
        .join('')
      return {
        lang: 'tsx',
        code: `import { ${hookName} } from '@clerk/clerk-react'

function Example() {
  const data = ${hookName}()
  return null
}`,
      }
    }
    return {
      lang: 'tsx',
      code: `import { /* ${identifier} */ } from '@clerk/clerk-react'

// See Typedoc details below for props and usage`,
    }
  }

  if (category === 'nextjs') {
    return {
      lang: 'tsx',
      code: `import { /* ${identifier} */ } from '@clerk/nextjs'

// See Typedoc details below for API and examples`,
    }
  }

  if (category === 'backend') {
    return {
      lang: 'ts',
      code: `import { /* ${identifier} */ } from '@clerk/backend'

// Example
// const result = /* ${identifier} */(/* options */)`,
    }
  }

  if (category === 'shared') {
    return {
      lang: 'ts',
      code: `import { /* ${identifier} */ } from '@clerk/shared'

// See Typedoc details below`,
    }
  }

  // types or anything else
  return { lang: 'ts', code: `// See Typedoc details below` }
}

function buildDocContent(typedocRelPathNoExt) {
  const title = titleCase(typedocRelPathNoExt)
  const usage = deriveUsageSnippet(typedocRelPathNoExt)
  const description = `Auto-generated reference for ${typedocRelPathNoExt}`
  return `---
title: ${title}
description: ${description}
---

## Overview

This page documents ${'`' + typedocRelPathNoExt + '`'} from the Clerk SDKs.

## Usage

\`\`\`${usage.lang}
${usage.code}
\`\`\`

## API

<Typedoc src="${typedocRelPathNoExt}" />
`
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true })
}

async function main() {
  const typedocFiles = await listMdxFiles(TYPEDOC_DIR)
  const typedocRelNoExt = typedocFiles
    .map((f) => relFrom(TYPEDOC_DIR, f))
    .map((r) => r.replace(/\.mdx$/, ''))

  const docsFiles = await listMdxFiles(DOCS_DIR)

  // Find all referenced Typedoc src values
  const referenced = new Set()
  const typedocRegex = /<Typedoc\s+[^>]*src=["']([^"']+)["'][^>]*>/g
  for (const file of docsFiles) {
    const contents = await fs.readFile(file, 'utf8')
    let match
    while ((match = typedocRegex.exec(contents)) !== null) {
      referenced.add(match[1])
    }
  }

  // Determine which typedoc pages are not yet referenced anywhere
  const missing = typedocRelNoExt.filter((p) => !referenced.has(p))

  // Generate docs for missing entries
  const created = []
  for (const relPath of missing) {
    const outFile = path.join(OUTPUT_BASE, relPath + '.mdx')
    const outDir = path.dirname(outFile)
    await ensureDir(outDir)
    const content = buildDocContent(relPath)
    await fs.writeFile(outFile, content, 'utf8')
    created.push(relPath)
  }

  // Write an overview index listing everything generated
  if (created.length > 0) {
    // Group by top-level category
    const groups = created.reduce((acc, item) => {
      const [group] = item.split('/')
      if (!acc[group]) acc[group] = []
      acc[group].push(item)
      return acc
    }, /** @type {Record<string, string[]>} */ ({}))

    const indexLines = []
    indexLines.push('---')
    indexLines.push('title: API Reference (Auto-Generated)')
    indexLines.push('description: Generated pages for Typedoc entries not yet covered in guides')
    indexLines.push('---\n')
    indexLines.push('These pages are auto-generated from Typedoc and include usage stubs:')
    indexLines.push('')
    for (const group of Object.keys(groups).sort()) {
      indexLines.push(`### ${titleCase(group)}`)
      indexLines.push('')
      for (const item of groups[group].sort()) {
        const link = item + '.mdx'
        indexLines.push(`- [${titleCase(item)}](/docs/references/api/${item})`)
      }
      indexLines.push('')
    }

    await ensureDir(OUTPUT_BASE)
    await fs.writeFile(path.join(OUTPUT_BASE, 'overview.mdx'), indexLines.join('\n'), 'utf8')
  } else {
    await ensureDir(OUTPUT_BASE)
    const indexPath = path.join(OUTPUT_BASE, 'overview.mdx')
    const content = `---\ntitle: API Reference (Auto-Generated)\ndescription: All Typedoc entries are already referenced in existing docs.\n---\n\nNo new pages were generated.`
    await fs.writeFile(indexPath, content, 'utf8')
  }

  console.info(`Generated ${created.length} new API reference page(s) under /docs/references/api/`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

