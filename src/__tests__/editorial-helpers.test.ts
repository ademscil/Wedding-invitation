import { describe, it, expect } from 'vitest';
import {
  alpha,
  contrastInk,
  isDarkSurface,
  resolveTemplateTheme,
} from '@/components/invitation/sections/editorial-helpers';
import type { TemplateTheme } from '@/templates/types';

const baseTheme: TemplateTheme = {
  colors: {
    primary: '#1d3d33',
    secondary: '#c6a163',
    accent: '#8b6f5c',
    background: '#faf7f0',
    text: '#2f241b',
    textMuted: '#786958',
  },
  fonts: {
    heading: 'serif',
    body: 'sans-serif',
    script: 'cursive',
  },
};

describe('editorial-helpers', () => {
  it('appends alpha only to valid 6-digit hex colors', () => {
    expect(alpha('#1d3d33', '80')).toBe('#1d3d3380');
    expect(alpha('rgb(0,0,0)', '80')).toBe('rgb(0,0,0)');
  });

  it('picks accessible foreground contrast for light gold and dark evergreen', () => {
    expect(contrastInk('#e4bd80')).toBe('#1a241f');
    expect(contrastInk('#1d3d33')).toBe('#fffaf0');
    expect(contrastInk('#111e33')).toBe('#fffaf0');
  });

  it('detects dark vs light theme surfaces', () => {
    expect(isDarkSurface('#111e33')).toBe(true);
    expect(isDarkSurface('#faf7f0')).toBe(false);
  });

  it('merges custom primary and secondary settings without mutating base theme', () => {
    const merged = resolveTemplateTheme(baseTheme, {
      primaryColor: '#8c3e52',
      secondaryColor: '#e4bd80',
    });
    expect(merged.colors.primary).toBe('#8c3e52');
    expect(merged.colors.secondary).toBe('#e4bd80');
    expect(merged.colors.background).toBe(baseTheme.colors.background);
    expect(baseTheme.colors.primary).toBe('#1d3d33');
  });
});
