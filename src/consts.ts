import { envClient } from '@/env.client'

// Site data
export const SITE = {
  url: envClient.PUBLIC_SITE_URL,
  domain: new URL(envClient.PUBLIC_SITE_URL).hostname,
  languages: {
    default: 'es',
    es: 'es',
    en: 'en',
  },

  files: {
    manifest: '/manifest.webmanifest',
    sitemap: '/sitemap-index.xml',
  },
}

// Company related
export const COMPANY = {
  name: 'La Presencia del Señor Jesús',
  nameShort: 'ICPSJ',
  nameLong: 'Iglesia de Cristo La Presencia del Señor Jesús',
  brand: {
    color: '#ff3500',
    colorBackground: '#03060a',
  },
  social: {
    facebook: 'https://www.facebook.com/iglesia.icpsj/',
    instagram: 'https://instagram.com/iglesia.de.cristo.psj_27',
    whatsapp: 'https://wa.me/50259347862',
    tiktok: 'https://tiktok.com/@iglesia.de.cristo27',
    threads: 'https://threads.com/@iglesia.de.cristo.psj_27',
  },
  address: {
    locality: 'Guatemala',
    country: 'Guatemala',
    countryCode: 'GT',
    region: 'Mixco',
    postalCode: '01057',
    full: 'Guatemala, Guatemala, Mixco',
    // biome-ignore lint/style/useNumericSeparators: coordinates
    lat: 14.6605073,
    // biome-ignore lint/style/useNumericSeparators: coordinates
    lng: -90.5774987,
  },
  pastors: {
    primary: {
      fullName: 'Jesús Raxón',
    },
    secondary: {
      fullName: 'Hugo Sánchez',
    },
    third: {
      fullName: 'Herminio Ochoa',
    },
  },

  emails: {
    info: `info@${SITE.domain}`,
    web: `web@${SITE.domain}`,
    noReply: `noreply@updates.${SITE.domain}`,
  },
  foundingDate: '2021-01-31',
}
