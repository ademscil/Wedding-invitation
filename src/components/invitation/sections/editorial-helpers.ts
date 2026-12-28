import type { TemplateTheme } from '@/templates/types';
import type { InvitationSettings } from '@/types';

const HEX6 = /^#[0-9a-f]{6}$/i;

/** Append a 2-digit alpha suffix safely to a 6-digit hex color. */
export function alpha(hex: string, suffix: string): string {
  return HEX6.test(hex) ? `${hex}${suffix}` : hex;
}

/**
 * Compute readable foreground color (dark evergreen/charcoal vs warm ivory)
 * against a 6-digit hex background using WCAG relative luminance so buttons
 * and badges stay legible on gold, pastel, light, and dark wedding themes.
 */
export function contrastInk(bgHex: string): string {
  if (!HEX6.test(bgHex)) return '#ffffff';
  const r = parseInt(bgHex.slice(1, 3), 16) / 255;
  const g = parseInt(bgHex.slice(3, 5), 16) / 255;
  const b = parseInt(bgHex.slice(5, 7), 16) / 255;
  const linear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const lum = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  return lum > 0.45 ? '#1a241f' : '#fffaf0';
}

/** Determine whether a theme uses a dark background surface. */
export function isDarkSurface(bgHex: string): boolean {
  if (!HEX6.test(bgHex)) return false;
  const r = parseInt(bgHex.slice(1, 3), 16) / 255;
  const g = parseInt(bgHex.slice(3, 5), 16) / 255;
  const b = parseInt(bgHex.slice(5, 7), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.35;
}

/** Merge couple's custom primary/secondary colors onto a classic template theme. */
export function resolveTemplateTheme(
  base: TemplateTheme,
  settings: InvitationSettings
): TemplateTheme {
  return {
    ...base,
    colors: {
      ...base.colors,
      ...(settings.primaryColor ? { primary: settings.primaryColor } : {}),
      ...(settings.secondaryColor ? { secondary: settings.secondaryColor } : {}),
    },
  };
}
