import { bookingSkinForCategory, SKIN_PALETTES } from './booking/bookingSkin'

/** Matches public booking layout before customization (dark ≈ hsl(0,0%,9%)). */
export const DEFAULT_PUBLIC_PAGE_BG_DARK = '#171717'
/** Light mode: soft gray so white cards stand out from the page. */
export const DEFAULT_PUBLIC_PAGE_BG_LIGHT = '#EEF1F5'

/** Page background of a rubro before the owner customizes it. */
export function defaultPublicPageBackground(isDark: boolean, category?: string | null): string {
  const skin = bookingSkinForCategory(category)
  if (skin === 'CLASSIC') return isDark ? DEFAULT_PUBLIC_PAGE_BG_DARK : DEFAULT_PUBLIC_PAGE_BG_LIGHT
  return isDark ? SKIN_PALETTES[skin].darkBackground : SKIN_PALETTES[skin].lightBackground
}

const HEX6 = /^#[0-9A-Fa-f]{6}$/

export function resolvePublicPageBackground(
  isDark: boolean,
  darkStored: string | null | undefined,
  lightStored: string | null | undefined,
  category?: string | null
): string {
  if (isDark) {
    const d = darkStored?.trim()
    if (d && HEX6.test(d)) return d.toUpperCase()
    return defaultPublicPageBackground(true, category)
  }
  const l = lightStored?.trim()
  if (l && HEX6.test(l)) return l.toUpperCase()
  return defaultPublicPageBackground(false, category)
}
