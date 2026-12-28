// biome-ignore lint/performance/noNamespaceImport: allowed
import * as z from 'zod'

export const envClientSchema = z.object({
  PUBLIC_SITE_URL: z.url(),
})

export const envClient = envClientSchema.parse(import.meta.env)
