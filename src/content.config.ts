import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const studies = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/studies' }),

  schema: z.object({
    title: z.string(),
    description: z.string(),
    book: z.string(),
    en: z.string().optional(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    imageSrc: z.string(),
    imageAlt: z.string(),
  }),
})

const devotionals = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/devotionals' }),

  schema: z.object({
    title: z.string(),
    verse: z.string(),
    cite: z.string(),
    en: z.string().optional(),
    tags: z.array(z.string()),
    description: z.string(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
  }),
})

export const collections = { studies, devotionals }
