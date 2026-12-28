import english from '@/i18n/locales/en.json'
import spanish from '@/i18n/locales/es.json'

const LANG = {
  english: 'en',
  spanish: 'es',
}

export const getI18N = ({ currentLocale = 'es' }: { currentLocale: string | undefined }) => {
  if (currentLocale === LANG.english) {
    return { ...spanish, ...english }
  }
  return spanish
}
