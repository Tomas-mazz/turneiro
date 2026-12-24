import type { CSSProperties } from 'react'
import { mixHex, mixTowardBlack } from './colorMix'
import { isDarkUiForBackground, normalizeHex6, relativeLuminanceFromHex } from './luminance'
import { SKIN_PALETTES, type BookingSkin } from './bookingSkin'
import {
  DEFAULT_PUBLIC_PAGE_BG_DARK,
  DEFAULT_PUBLIC_PAGE_BG_LIGHT,
} from '@/lib/publicPageBackground'

type SkinOptions = {
  skin?: BookingSkin
  /** Owner's brand color; replaces the skin accent when set. */
  brandColor?: string | null
}

/**
 * CSS custom properties for the public booking shell so text, stepper, cart and controls
 * stay readable on owner-defined background colors.
 */
export function bookingPageCssVars(
  backgroundHex: string,
  { skin = 'CLASSIC', brandColor }: SkinOptions = {}
): CSSProperties {
  const base = { ...SHAPE_VARS, ...baseCssVars(backgroundHex) }
  return skin === 'CLASSIC' ? base : { ...base, ...skinCssVars(backgroundHex, skin, brandColor) }
}

/** Shape and cover of the classic look; skins override them. */
const SHAPE_VARS = {
  '--booking-radius-card': '1rem',
  '--booking-radius-control': '0.5rem',
  '--booking-card-shadow': '0 1px 2px 0 rgba(0,0,0,0.05)',
  '--booking-hero-overlay':
    'linear-gradient(to bottom, rgba(0,0,0,0.6), rgba(0,0,0,0.25), rgba(0,0,0,0.8))',
  '--booking-accent': 'var(--booking-fg)',
  '--booking-accent-fg': 'var(--booking-page-bg)',
} as CSSProperties

function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminanceFromHex(a), relativeLuminanceFromHex(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function skinCssVars(
  backgroundHex: string,
  skin: Exclude<BookingSkin, 'CLASSIC'>,
  brandColor: string | null | undefined
): CSSProperties {
  const palette = SKIN_PALETTES[skin]
  const hex = normalizeHex6(backgroundHex, palette.lightBackground)
  const dark = isDarkUiForBackground(hex)
  const defaultAccent = dark ? palette.darkAccent : palette.lightAccent
  const accent = brandColor ? normalizeHex6(brandColor, defaultAccent) : defaultAccent
  const accentFg =
    contrastRatio(accent, '#FFFFFF') >= contrastRatio(accent, palette.darkBackground)
      ? '#FFFFFF'
      : palette.darkBackground
  // Same tint for text, borders and shadows, so nothing reads as plain gray.
  const ink = (alpha: number) => `rgba(${palette.inkRgb},${alpha})`

  return {
    '--booking-radius-card': '1.5rem',
    '--booking-radius-control': '0.875rem',
    '--booking-card-shadow': dark ? '0 14px 36px -18px rgba(0,0,0,0.6)' : `0 14px 36px -18px ${ink(0.28)}`,
    '--booking-hero-overlay': `linear-gradient(to bottom, rgba(${palette.overlayRgb},0.45), rgba(${palette.overlayRgb},0.12), rgba(${palette.overlayRgb},0.78))`,
    '--booking-accent': accent,
    '--booking-accent-fg': accentFg,
    '--booking-selected-bg': accent,
    '--booking-selected-fg': accentFg,
    '--booking-cta-bg': accent,
    '--booking-cta-fg': accentFg,
    '--booking-bullet-fill': accent,
    ...(dark
      ? {}
      : {
          '--booking-fg': ink(1),
          '--booking-fg-muted': ink(0.78),
          '--booking-fg-subtle': ink(0.66),
          '--booking-fg-heading': ink(0.86),
          '--booking-border': ink(0.18),
          '--booking-border-soft': ink(0.1),
          '--booking-divide': ink(0.12),
          '--booking-row-hover': ink(0.04),
          '--booking-control-bg': ink(0.05),
          '--booking-control-hover': ink(0.1),
          '--booking-control-text': ink(0.94),
          '--booking-bullet-border': ink(0.4),
          '--booking-avatar-bg': mixHex(accent, '#FFFFFF', 0.84),
          '--booking-avatar-text': ink(0.85),
          '--booking-link-hover': ink(1),
          '--booking-input-border': ink(0.24),
          '--booking-input-text': ink(0.94),
          '--booking-input-placeholder': ink(0.5),
          '--booking-card-border': ink(0.1),
          '--booking-footer-muted': ink(0.7),
        }),
  } as CSSProperties
}

function baseCssVars(backgroundHex: string): CSSProperties {
  const hex = normalizeHex6(backgroundHex, DEFAULT_PUBLIC_PAGE_BG_DARK)
  const dark = isDarkUiForBackground(hex)

  if (dark) {
    /* Superficies elevadas: mezcla del color del negocio + blanco (no blanco puro; coherencia con el fondo). */
    const modalSurface = mixHex(hex, '#FFFFFF', 0.76)
    const cartSurface = mixHex(hex, '#FFFFFF', 0.7)
    const ctaFill = mixHex(hex, '#111111', 0.72)

    return {
      '--booking-page-bg': hex,
      /* Selected day/time and the confirm button. */
      '--booking-selected-bg': 'rgba(255,255,255,0.96)',
      '--booking-selected-fg': hex,
      '--booking-cta-bg': '#3B82F6',
      '--booking-cta-fg': '#FFFFFF',
      '--booking-fg': 'rgba(255,255,255,0.96)',
      '--booking-fg-muted': 'rgba(255,255,255,0.72)',
      '--booking-fg-subtle': 'rgba(255,255,255,0.52)',
      '--booking-fg-heading': 'rgba(255,255,255,0.78)',
      '--booking-border': 'rgba(255,255,255,0.22)',
      '--booking-border-soft': 'rgba(255,255,255,0.12)',
      '--booking-divide': 'rgba(255,255,255,0.18)',
      '--booking-row-hover': 'rgba(255,255,255,0.08)',
      '--booking-control-bg': 'rgba(255,255,255,0.14)',
      '--booking-control-hover': 'rgba(255,255,255,0.22)',
      '--booking-control-text': 'rgba(255,255,255,0.96)',
      '--booking-dropdown-bg': 'rgba(28,28,32,0.96)',
      '--booking-dropdown-hover': 'rgba(255,255,255,0.1)',
      '--booking-stepper-track': 'rgba(255,255,255,0.22)',
      '--booking-stepper-fill': 'rgba(255,255,255,0.88)',
      '--booking-stepper-muted': 'rgba(255,255,255,0.48)',
      '--booking-stepper-active': 'rgba(255,255,255,0.96)',
      '--booking-stepper-done': 'rgba(255,255,255,0.62)',
      '--booking-stepper-ring-offset': hex,
      '--booking-stepper-dot-border-strong': 'rgba(255,255,255,0.55)',
      '--booking-stepper-dot-fill': hex,
      '--booking-bullet-border': 'rgba(255,255,255,0.45)',
      '--booking-bullet-fill': '#ffffff',
      '--booking-avatar-bg': 'rgba(255,255,255,0.16)',
      '--booking-avatar-text': 'rgba(255,255,255,0.92)',
      '--booking-link-hover': 'rgba(255,255,255,1)',
      '--booking-input-bg': 'rgba(0,0,0,0.22)',
      '--booking-input-border': 'rgba(255,255,255,0.28)',
      '--booking-input-text': 'rgba(255,255,255,0.96)',
      '--booking-input-placeholder': 'rgba(255,255,255,0.45)',
      '--booking-card-bg': 'rgba(0,0,0,0.2)',
      '--booking-card-border': 'rgba(255,255,255,0.18)',
      '--booking-secondary-btn-border': 'rgba(255,255,255,0.35)',
      '--booking-secondary-btn-bg': 'rgba(255,255,255,0.1)',
      /* Modales / carrito: tinte del color de página + blanco */
      '--booking-modal-bg': modalSurface,
      // Dark page background: keep glass panels readable with light text.
      '--booking-modal-fg': 'rgba(255,255,255,0.96)',
      '--booking-modal-fg-muted': 'rgba(255,255,255,0.78)',
      '--booking-modal-fg-subtle': 'rgba(255,255,255,0.6)',
      '--booking-modal-border': 'rgba(255,255,255,0.22)',
      '--booking-modal-hover': 'rgba(255,255,255,0.1)',
      '--booking-modal-control-bg': 'rgba(255,255,255,0.1)',
      '--booking-modal-control-hover': 'rgba(255,255,255,0.16)',
      '--booking-modal-avatar-bg': 'rgba(255,255,255,0.14)',
      '--booking-modal-avatar-text': 'rgba(255,255,255,0.92)',
      '--booking-modal-disabled-bg': 'rgba(255,255,255,0.06)',
      '--booking-cart-bg': cartSurface,
      '--booking-cart-fg': 'rgba(255,255,255,0.96)',
      '--booking-cart-fg-muted': 'rgba(255,255,255,0.78)',
      '--booking-cart-border': 'rgba(255,255,255,0.18)',
      '--booking-cart-shadow': '0 -6px 36px rgba(0,0,0,0.22)',
      '--booking-cart-cta-bg': ctaFill,
      '--booking-cart-cta-text': '#fafafa',
      '--booking-cart-cta-hover': mixHex(ctaFill, '#000000', 0.12),
      '--booking-cart-close-border': 'rgba(255,255,255,0.22)',
      '--booking-cart-close-text': 'rgba(255,255,255,0.78)',
      '--booking-cart-close-hover': 'rgba(255,255,255,0.12)',
      /* Cristal esmerilado (blur): tinte suave hacia el color de página + fallback opaco */
      // iOS-like glass: less opaque fill, more blur-driven translucency.
      '--booking-glass-fill': `color-mix(in srgb, ${hex} 30%, rgba(255, 255, 255, 0.12))`,
      '--booking-glass-border': 'rgba(255, 255, 255, 0.52)',
      '--booking-glass-shadow':
        '0 12px 48px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
      '--booking-glass-fallback': modalSurface,
      '--booking-footer-muted': 'rgba(255,255,255,0.62)',
    } as CSSProperties
  }

  const modalSurfaceLight = mixHex(hex, '#FFFFFF', 0.42)
  const cartSurfaceLight = mixHex(hex, '#FFFFFF', 0.48)
  const modalBorderLight = mixTowardBlack(modalSurfaceLight, 0.08)
  const cartBorderLight = mixTowardBlack(cartSurfaceLight, 0.09)
  const ctaFillLight = mixHex(hex, '#171717', 0.55)

  return {
    '--booking-page-bg': hex,
    /* Selected day/time and the confirm button. */
    '--booking-selected-bg': '#2563EB',
    '--booking-selected-fg': '#FFFFFF',
    '--booking-cta-bg': '#2563EB',
    '--booking-cta-fg': '#FFFFFF',
    '--booking-fg': 'rgba(23,23,23,0.96)',
    '--booking-fg-muted': 'rgba(23,23,23,0.72)',
    '--booking-fg-subtle': 'rgba(23,23,23,0.55)',
    '--booking-fg-heading': 'rgba(23,23,23,0.78)',
    '--booking-border': 'rgba(23,23,23,0.18)',
    '--booking-border-soft': 'rgba(23,23,23,0.1)',
    '--booking-divide': 'rgba(23,23,23,0.14)',
    '--booking-row-hover': 'rgba(0,0,0,0.05)',
    '--booking-control-bg': 'rgba(0,0,0,0.06)',
    '--booking-control-hover': 'rgba(0,0,0,0.1)',
    '--booking-control-text': 'rgba(23,23,23,0.92)',
    '--booking-dropdown-bg': 'rgba(255,255,255,0.98)',
    '--booking-dropdown-hover': 'rgba(0,0,0,0.06)',
    '--booking-stepper-track': 'rgba(23,23,23,0.18)',
    '--booking-stepper-fill': 'rgba(23,23,23,0.82)',
    '--booking-stepper-muted': 'rgba(23,23,23,0.45)',
    '--booking-stepper-active': 'rgba(23,23,23,0.94)',
    '--booking-stepper-done': 'rgba(23,23,23,0.62)',
    '--booking-stepper-ring-offset': hex,
    '--booking-stepper-dot-border-strong': 'rgba(23,23,23,0.55)',
    '--booking-stepper-dot-fill': hex,
    '--booking-bullet-border': 'rgba(23,23,23,0.45)',
    '--booking-bullet-fill': '#171717',
    '--booking-cart-bg': cartSurfaceLight,
    '--booking-cart-fg': '#171717',
    '--booking-cart-fg-muted': 'rgba(23,23,23,0.72)',
    '--booking-cart-border': cartBorderLight,
    '--booking-cart-shadow': '0 -4px 28px rgba(0,0,0,0.14)',
    '--booking-cart-cta-bg': ctaFillLight,
    '--booking-cart-cta-text': '#fafafa',
    '--booking-cart-cta-hover': mixHex(ctaFillLight, '#000000', 0.1),
    '--booking-cart-close-border': mixTowardBlack(cartSurfaceLight, 0.12),
    '--booking-cart-close-text': 'rgba(23,23,23,0.55)',
    '--booking-cart-close-hover': mixTowardBlack(cartSurfaceLight, 0.05),
    '--booking-avatar-bg': 'rgba(0,0,0,0.08)',
    '--booking-avatar-text': 'rgba(23,23,23,0.85)',
    '--booking-link-hover': 'rgba(23,23,23,1)',
    '--booking-input-bg': '#ffffff',
    '--booking-input-border': 'rgba(23,23,23,0.22)',
    '--booking-input-text': 'rgba(23,23,23,0.92)',
    '--booking-input-placeholder': 'rgba(23,23,23,0.42)',
    '--booking-card-bg': '#ffffff',
    '--booking-card-border': 'rgba(23,23,23,0.12)',
    '--booking-secondary-btn-border': 'rgba(23,23,23,0.28)',
    '--booking-secondary-btn-bg': 'transparent',
    '--booking-modal-bg': modalSurfaceLight,
    '--booking-modal-fg': '#171717',
    '--booking-modal-fg-muted': 'rgba(23,23,23,0.65)',
    '--booking-modal-fg-subtle': 'rgba(23,23,23,0.5)',
    '--booking-modal-border': modalBorderLight,
    '--booking-modal-hover': 'rgba(0,0,0,0.06)',
    '--booking-modal-control-bg': mixTowardBlack(modalSurfaceLight, 0.04),
    '--booking-modal-control-hover': mixTowardBlack(modalSurfaceLight, 0.08),
    '--booking-modal-avatar-bg': mixTowardBlack(modalSurfaceLight, 0.07),
    '--booking-modal-avatar-text': '#171717',
    '--booking-modal-disabled-bg': mixTowardBlack(modalSurfaceLight, 0.03),
    // Light UI: keep glass bright but still translucent.
    '--booking-glass-fill': `color-mix(in srgb, ${hex} 18%, rgba(255, 255, 255, 0.16))`,
    '--booking-glass-border': 'rgba(255, 255, 255, 0.72)',
    '--booking-glass-shadow':
      '0 12px 40px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
    '--booking-glass-fallback': modalSurfaceLight,
    '--booking-footer-muted': 'rgba(23,23,23,0.55)',
  } as CSSProperties
}

/** Fallback vars when no custom background is applied (e.g. hero). */
export function bookingPageCssVarsFromTheme(isDarkTheme: boolean): CSSProperties {
  return bookingPageCssVars(isDarkTheme ? DEFAULT_PUBLIC_PAGE_BG_DARK : DEFAULT_PUBLIC_PAGE_BG_LIGHT)
}
