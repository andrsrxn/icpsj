import * as z from 'zod'

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  RESEND_API_KEY: z.string(),
  PUBLIC_SITE_URL: z.url(),
})

export const env = envSchema.parse(import.meta.env)
