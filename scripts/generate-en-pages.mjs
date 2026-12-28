import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defaultLang, routes } from '../src/i18n/ui.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const pagesDir = join(rootDir, 'src', 'pages')
const targetLocale = 'en'
const targetDir = join(pagesDir, targetLocale)
const addOnly = process.argv.includes('--add-only')

const LOCALE_DIRS = new Set(Object.keys(routes).filter(lang => lang !== defaultLang))

function isRecord(value) {
  return typeof value === 'object' && value !== null
}

function translateRelativePath(relPath, routeMap) {
  const normalized = relPath.replaceAll('\\', '/')
  const ext = extname(normalized)
  const withoutExt = normalized.slice(0, -ext.length)
  const segments = withoutExt.split('/')

  let currentMap = routeMap
  const translatedSegments = segments.map((segment, index) => {
    const isLast = index === segments.length - 1
    if (isLast && segment === 'index') {
      return 'index'
    }

    if (!isRecord(currentMap)) {
      return segment
    }

    const entry = currentMap[segment]
    if (typeof entry === 'string') {
      currentMap = undefined
      return entry
    }

    if (isRecord(entry)) {
      currentMap = entry
      return typeof entry.index === 'string' ? entry.index : segment
    }

    currentMap = undefined
    return segment
  })

  return `${translatedSegments.join('/')}${ext}`
}

function collectSourceFiles(dir) {
  const results = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name)
    const relPath = relative(pagesDir, fullPath).replaceAll('\\', '/')
    const topSegment = relPath.split('/')[0]

    if (LOCALE_DIRS.has(topSegment)) {
      continue
    }

    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath))
    } else if (entry.isFile()) {
      results.push(relPath)
    }
  }
  return results
}

const enRoutes = routes[targetLocale]
if (!isRecord(enRoutes)) {
  throw new Error(`Missing routes configuration for "${targetLocale}" in src/i18n/ui.ts`)
}

if (!addOnly && existsSync(targetDir)) {
  rmSync(targetDir, { recursive: true, force: true })
}

mkdirSync(targetDir, { recursive: true })

const sourceFiles = collectSourceFiles(pagesDir)
let createdCount = 0
let skippedCount = 0

for (const relPath of sourceFiles) {
  const translatedRelPath = translateRelativePath(relPath, enRoutes)
  const srcFile = join(pagesDir, relPath)
  const destFile = join(targetDir, translatedRelPath)

  if (addOnly && existsSync(destFile)) {
    skippedCount++
    continue
  }

  mkdirSync(dirname(destFile), { recursive: true })

  if (extname(srcFile) === '.astro') {
    const content = readFileSync(srcFile, 'utf8').replaceAll('\r\n', '\n')
    writeFileSync(destFile, content, 'utf8')
  } else {
    cpSync(srcFile, destFile)
  }

  createdCount++
}

const modeLabel = addOnly ? 'add-only' : 'override'
console.log(
  `[${modeLabel}] Generated ${createdCount} file(s) in src/pages/${targetLocale}/` +
    (skippedCount > 0 ? ` (${skippedCount} existing skipped)` : '')
)
