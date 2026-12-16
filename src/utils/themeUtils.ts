import { ColorToken, Theme, Themes } from '@/constants/theme';

export const THEME_STORAGE_KEY = 'theme';

export const isTheme = (value: unknown): value is Theme =>
  value === Themes.LIGHT || value === Themes.DARK;

// Inline script injected in <Head> so it runs before first paint and before React
// hydrates, setting data-theme on <html> so CSS is correct from the very first frame
// (no theme flash) and SSR stays crawler-friendly.
export const themeInitScript = `
(function () {
  try {
    var saved = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (saved !== '${Themes.LIGHT}' && saved !== '${Themes.DARK}') saved = '${Themes.DARK}';
    document.documentElement.setAttribute('data-theme', saved);
  } catch (e) {}
})();
`;

// Resolve a CSS color token to a static, theme-aware fallback value. Used for MUI theme
// generation so the palette is correct on first paint without reading computed styles.
export const getCssVarWithTheme = (token: ColorToken, isDark: boolean): string => {
  const lightFallbacks: Record<ColorToken, string> = {
    '--primary': '#0e4eab',
    '--primary-text': '#ffffff',
    '--bg-primary': '#ffffff',
    '--bg-secondary': '#d7e6f6',
    '--bg-tertiary': '#f3f7fd',
    '--text-primary': '#0c1730',
    '--text-secondary': '#31445f',
    '--border-primary': '#c5d4e8',
    '--border-secondary': '#6e89ab',
    '--hover-primary': '#e7f0fc',
    '--hover-secondary': '#dce8f6',
  };

  const darkFallbacks: Record<ColorToken, string> = {
    '--primary': '#9ed0ff',
    '--primary-text': '#06203a',
    '--bg-primary': '#122033',
    '--bg-secondary': '#070e18',
    '--bg-tertiary': '#1a2d46',
    '--text-primary': '#f7faff',
    '--text-secondary': '#d2deee',
    '--border-primary': '#2d4664',
    '--border-secondary': '#4d6d92',
    '--hover-primary': '#1a2d46',
    '--hover-secondary': '#243956',
  };

  const fallbacks = isDark ? darkFallbacks : lightFallbacks;
  return fallbacks[token] || (isDark ? '#000' : '#fff');
};
