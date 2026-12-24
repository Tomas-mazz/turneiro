/**
 * Visual identity of the public booking page per rubro. Same page and flow for everyone:
 * a skin only changes colors, heading font, corner radius and the fallback cover.
 */
export type BookingSkin = 'CLASSIC' | 'BEAUTY' | 'NEUTRAL'

export function bookingSkinForCategory(category: string | null | undefined): BookingSkin {
  switch ((category ?? '').trim().toLowerCase()) {
    case 'salon':
    case 'manicure':
      return 'BEAUTY'
    case 'wellness':
      return 'NEUTRAL'
    default:
      return 'CLASSIC'
  }
}

/** Theme a new business starts with; the owner can change it later. */
export function defaultThemeForCategory(category: string | null | undefined): 'DARK' | 'LIGHT' {
  return bookingSkinForCategory(category) === 'CLASSIC' ? 'DARK' : 'LIGHT'
}

export type SkinPalette = {
  lightBackground: string
  darkBackground: string
  /** Text on light backgrounds, as "r,g,b" so it can be used with any opacity. */
  inkRgb: string
  lightAccent: string
  darkAccent: string
  /** Cover tint as "r,g,b"; keeps the white title readable over the photo. */
  overlayRgb: string
}

export const SKIN_PALETTES: Record<Exclude<BookingSkin, 'CLASSIC'>, SkinPalette> = {
  // Cream, dusty rose and burgundy.
  BEAUTY: {
    lightBackground: '#FBF3EF',
    darkBackground: '#2A1A20',
    inkRgb: '62,34,43',
    lightAccent: '#8E3B52',
    darkAccent: '#E8B4BC',
    overlayRgb: '62,26,38',
  },
  // Linen, sand and taupe.
  NEUTRAL: {
    lightBackground: '#F6F2EC',
    darkBackground: '#24201B',
    inkRgb: '51,44,36',
    lightAccent: '#6F5E4E',
    darkAccent: '#DCCBB5',
    overlayRgb: '46,38,30',
  },
}
