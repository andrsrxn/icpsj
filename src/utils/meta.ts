import { COMPANY } from '@/consts'

export function generateSiteTitle(title: string) {
  return `${title} | ${COMPANY.name}`
}
