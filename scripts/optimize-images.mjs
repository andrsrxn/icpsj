import { readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const imagesDir = join(rootDir, 'public', 'images')

const RASTER_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

function collectImages(dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectImages(fullPath))
    } else if (entry.isFile() && RASTER_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      files.push(fullPath)
    }
  }
  return files
}

async function optimizeImage(filePath) {
  const relPath = relative(imagesDir, filePath).replaceAll('\\', '/')
  const ext = extname(filePath).toLowerCase()
  const isPng = ext === '.png'
  const isResourceLogo = relPath.startsWith('resources/logos/')

  const inputBuffer = readFileSync(filePath)
  let pipeline = sharp(inputBuffer).rotate()

  if (!isPng) {
    pipeline = pipeline.removeAlpha()
  }

  if (isResourceLogo) {
    pipeline = pipeline.resize(150, 150, {
      fit: 'inside',
      withoutEnlargement: true,
    })
  } else {
    pipeline = pipeline.resize({
      width: 1024,
      withoutEnlargement: true,
    })
  }

  const outputBuffer = await pipeline
    .webp({
      quality: 80,
      alphaQuality: isPng ? 100 : 0,
    })
    .toBuffer()

  const outputPath = filePath.slice(0, -ext.length) + '.webp'
  writeFileSync(outputPath, outputBuffer)

  if (outputPath !== filePath) {
    unlinkSync(filePath)
  }

  const savedKb = ((inputBuffer.length - outputBuffer.length) / 1024).toFixed(1)
  console.log(
    `Optimized: ${relPath} -> ${relative(imagesDir, outputPath).replaceAll('\\', '/')} (${savedKb} KB saved)`
  )
}

const images = collectImages(imagesDir)

for (const imagePath of images) {
  await optimizeImage(imagePath)
}

console.log(`Done. Processed ${images.length} image(s) in public/images/.`)
