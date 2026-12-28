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
    '--primary': '#6f4e24',
    '--primary-text': '#f6f1e8',
    '--bg-primary': '#fffdf8',
    '--bg-secondary': '#f6f1e8',
    '--bg-tertiary': '#fffdf8',
    '--text-primary': '#161410',
    '--text-secondary': '#4a453c',
    '--border-primary': '#d4cbbd',
    '--border-secondary': '#4a453c',
    '--hover-primary': '#efe6d6',
    '--hover-secondary': '#e8dcc8',
  };

  const darkFallbacks: Record<ColorToken, string> = {
    '--primary': '#e0c08a',
    '--primary-text': '#141210',
    '--bg-primary': '#16181d',
    '--bg-secondary': '#0c0d10',
    '--bg-tertiary': '#16181d',
    '--text-primary': '#f3efe6',
    '--text-secondary': '#c9c2b4',
    '--border-primary': '#3a3832',
    '--border-secondary': '#c9c2b4',
    '--hover-primary': '#24221c',
    '--hover-secondary': '#1c1b18',
  };

  const fallbacks = isDark ? darkFallbacks : lightFallbacks;
  return fallbacks[token] || (isDark ? '#000' : '#fff');
};
