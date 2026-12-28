export const LANGUAGES = {
  en: {
    code: 'en',
    name: 'en',
  },
  es: {
    code: 'es',
    name: 'es',
  },
} as const

export type Route = string | Record<string, any>

export interface Routes {
  [lang: string]: {
    [key: string]: Route
  }
}

export const ui = {
  es: {
    home: 'Inicio',
    about: 'Acerca de',
    studies: 'Estudios',
    devotionals: 'Devocionales',
    resources: 'Recursos',
    schedule: 'Horarios',
    prayer: 'Oración',
    privacy: 'Política de Privacidad',
    terms: 'Términos y Condiciones',
    contact: 'Contacto',
  },
  en: {
    home: 'Home',
    about: 'About',
    studies: 'Studies',
    devotionals: 'Devotionals',
    resources: 'Resources',
    schedule: 'Schedule',
    prayer: 'Prayer',
    privacy: 'Privacy Policy',
    terms: 'Terms and Conditions',
    contact: 'Contact',
  },
} as const

export const defaultLang = 'es'
export const showDefaultLang = false

export const routes: Routes = {
  es: {
    'acerca-de': 'acerca-de',
    estudios: {
      index: 'estudios',
      buscar: 'buscar',
      libros: {
        index: 'libros',
      },
      '[...slug]': '[...slug]',
    },
    devocionales: {
      index: 'devocionales',
      buscar: 'buscar',
    },
    contacto: 'contacto',
    oracion: 'oracion',
    horarios: 'horarios',
    recursos: 'recursos',
    'politica-de-privacidad': 'politica-de-privacidad',
    'terminos-y-condiciones': 'terminos-y-condiciones',
  },
  en: {
    'acerca-de': 'about',
    estudios: {
      index: 'studies',
      buscar: 'search',
      libros: {
        index: 'books',
      },
      '[...slug]': '[...slug]',
    },
    devocionales: {
      index: 'devotionals',
      buscar: 'search',
    },
    contacto: 'contact',
    oracion: 'prayer',
    horarios: 'schedule',
    recursos: 'resources',
    'politica-de-privacidad': 'privacy-policy',
    'terminos-y-condiciones': 'terms-and-conditions',
  },
}
