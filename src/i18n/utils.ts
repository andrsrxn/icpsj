import { defaultLang, type Route, routes, showDefaultLang, ui } from '@/i18n/ui'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getSegmentFromEntry(entry: unknown, fallback: string): string {
  if (typeof entry === 'string') {
    return entry
  }
  if (isRecord(entry)) {
    if (typeof entry.index === 'string') {
      return entry.index
    }
    const firstString = Object.values(entry).find((v): v is string => typeof v === 'string')
    if (firstString) {
      return firstString
    }
  }
  return fallback
}

export function getLangFromUrl(url: URL) {
  const [, lang] = url.pathname.split('/')
  if (lang && lang in ui) {
    return lang as keyof typeof ui
  }
  return defaultLang
}

export function useTranslations(lang: keyof typeof ui) {
  return function t(key: keyof (typeof ui)[typeof defaultLang]) {
    return ui[lang][key] || ui[defaultLang][key]
  }
}

export function useTranslatedPath(lang: keyof typeof routes) {
  return function translatePath(path: string, l: keyof typeof routes = lang): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const pathParts = normalizedPath.split('/').filter(Boolean)

    if (pathParts.length === 0) {
      return !showDefaultLang && l === defaultLang ? '/' : `/${l}`
    }

    const targetRoutes = routes[l]
    if (defaultLang === l || !targetRoutes) {
      return !showDefaultLang && l === defaultLang ? normalizedPath : `/${l}${normalizedPath}`
    }

    const translateParts = (parts: string[], routeObj: Record<string, unknown>): string => {
      const [currentPart, ...restParts] = parts
      if (currentPart === undefined) {
        return ''
      }

      const matchedKey = Object.keys(routeObj).find(
        key => key === currentPart || routeObj[key] === currentPart
      )

      if (!matchedKey) {
        return `/${currentPart}${translateParts(restParts, routeObj)}`
      }

      const entry = routeObj[matchedKey]

      if (typeof entry === 'string') {
        return `/${entry}${translateParts(restParts, routeObj)}`
      }

      if (isRecord(entry)) {
        const currentSegment = getSegmentFromEntry(entry, currentPart)
        const [nextPart, ...remainingParts] = restParts

        if (nextPart !== undefined) {
          const nestedKey = Object.keys(entry).find(
            key => key !== 'index' && (key === nextPart || entry[key] === nextPart)
          )

          if (nestedKey) {
            const nestedEntry = entry[nestedKey]
            const nestedSegment = getSegmentFromEntry(nestedEntry, nextPart)
            const nextScope = isRecord(nestedEntry) ? nestedEntry : entry
            return `/${currentSegment}/${nestedSegment}${translateParts(remainingParts, nextScope)}`
          }
        }

        return `/${currentSegment}${translateParts(restParts, entry)}`
      }

      return `/${currentPart}${translateParts(restParts, routeObj)}`
    }

    const translatedPath = translateParts(pathParts, targetRoutes)
    return !showDefaultLang && l === defaultLang ? translatedPath : `/${l}${translatedPath}`
  }
}

export function translateRoute(pathname: string): string {
  const pathParts = pathname.split('/').filter(Boolean)
  const [langPrefix] = pathParts

  if (langPrefix && langPrefix !== defaultLang && Object.hasOwn(routes, langPrefix)) {
    const langRoutes = routes[langPrefix]
    if (!langRoutes) {
      return pathname
    }

    let currentObject: Record<string, unknown> = langRoutes
    const translatedParts: string[] = []

    for (let i = 1; i < pathParts.length; i++) {
      const part = pathParts[i]
      if (part === undefined) {
        continue
      }

      const matchedKey = Object.keys(currentObject).find(
        key => key === part || currentObject[key] === part
      )

      if (matchedKey) {
        const currentValue = currentObject[matchedKey]
        if (typeof currentValue === 'string') {
          if (matchedKey !== 'index') {
            translatedParts.push(matchedKey)
          }
        } else if (isRecord(currentValue)) {
          translatedParts.push(matchedKey)
          currentObject = currentValue
        } else {
          translatedParts.push(part)
        }
      } else {
        translatedParts.push(part)
      }
    }

    return translatedParts.length > 0 ? `/${translatedParts.join('/')}` : '/'
  }

  return pathname
}

export function getRouteFromUrl(url: URL | string): Route | undefined {
  const parsedUrl = typeof url === 'string' ? new URL(url, 'http://localhost') : url
  const parts = parsedUrl.pathname.split('/').filter(Boolean)
  const lastPart = parts.at(-1)

  if (lastPart === undefined) {
    return undefined
  }

  const currentLang = getLangFromUrl(parsedUrl)

  if (defaultLang === currentLang) {
    const defaultRoutes = routes[defaultLang]
    if (!defaultRoutes) {
      return undefined
    }

    const firstPart = parts[0] ?? ''
    const translatedRoute = defaultRoutes[firstPart]

    if (isRecord(translatedRoute)) {
      const indexSegment = typeof translatedRoute.index === 'string' ? translatedRoute.index : ''

      if (indexSegment === lastPart) {
        return `/${indexSegment}`
      }

      for (const key in translatedRoute) {
        const value = translatedRoute[key]
        if (typeof value === 'string' && value === lastPart) {
          return `/${indexSegment}/${value}`
        }

        if (isRecord(value)) {
          const nestedIndex = typeof value.index === 'string' ? value.index : ''
          if (nestedIndex === lastPart) {
            return `/${indexSegment}/${nestedIndex}`
          }
          for (const key2 in value) {
            const nestedValue = value[key2]
            if (typeof nestedValue === 'string' && nestedValue === lastPart) {
              return `/${indexSegment}/${nestedValue}`
            }
          }
        }
      }

      return indexSegment ? `/${indexSegment}` : `/${firstPart}`
    }

    const directRoute = defaultRoutes[lastPart]
    return typeof directRoute === 'string' ? `/${directRoute}` : `/${firstPart}`
  }

  function findKeyByValue(
    obj: Record<string, unknown>,
    value: string,
    isFirstCall = true
  ): string | undefined {
    for (const key in obj) {
      const entry = obj[key]
      if (isFirstCall && isRecord(entry) && entry.index !== parts[1]) {
        continue
      }
      if (isRecord(entry)) {
        const result = findKeyByValue(entry, value, false)
        if (result !== undefined && result !== '') {
          const nestedEntry = entry[result]
          const nestedTarget =
            isRecord(nestedEntry) && typeof nestedEntry.index === 'string'
              ? nestedEntry.index
              : typeof nestedEntry === 'string'
                ? nestedEntry
                : undefined

          if (result === value || nestedTarget === undefined || !parts.includes(nestedTarget)) {
            return key
          }

          return `${key}/${result}`
        }
        if (isFirstCall && entry.index === parts[1]) {
          return key
        }
      } else if (entry === value) {
        return key === 'index' ? '' : key
      }
    }

    return undefined
  }

  const currentLangRoutes = routes[currentLang]
  if (!currentLangRoutes) {
    return undefined
  }

  const reversedKey = findKeyByValue(currentLangRoutes, lastPart)
  return reversedKey === undefined ? undefined : `/${reversedKey}`
}
