import type { AstroCookieSetOptions } from 'astro'
import { SITE } from '@/consts'
import { NODE_ENV } from '@/consts.server'

export const COOKIES_OPTIONS: AstroCookieSetOptions = {
  httpOnly: true,
  sameSite: NODE_ENV === 'production',
  secure: NODE_ENV === 'production',
  domain: SITE.domain,
}
