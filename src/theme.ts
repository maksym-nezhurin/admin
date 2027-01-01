import type { MantineThemeOverride, Tuple } from '@mantine/core';

/**
 * Motorhaven palette (Linear AUT-105, "Motorhaven brand tokens and implementation brief").
 * Light: brand green is primary. Dark: green surfaces, brand gold is primary with a green label.
 * Gold #D8B24C fails on light backgrounds (1.9:1): on light use gold-ink #8A6D12 for text/lines.
 */
export const brand = {
  green: '#0F2A1F',
  gold: '#D8B24C',
  goldInk: '#8A6D12',
  cream: '#F4F0E4',
  paper: '#FAF8F2',
  ink: '#121A16',
} as const;

const scale = (...c: string[]) => c as Tuple<string, 10>;

/** Green scale 50 → 900 (900 = brand green). */
const brandGreen = scale('#EFF6F2', '#DDEDE4', '#B9D9C8', '#86BDA0', '#4E9A73', '#2E7D55', '#236142', '#1B4A33', '#143726', '#0F2A1F');
/** Gold scale (500 = brand gold at index 5, 700 = gold-ink at index 8). */
const brandGold = scale('#FCF7E9', '#F8EED2', '#F5E2A8', '#F3D57E', '#E6C565', '#D8B24C', '#B8963A', '#9C7A2C', '#8A6D12', '#6E570E');
/** Mantine "blue" becomes the brief's semantic info #1D5F8A, so info alerts stay on palette. */
const info = scale('#EAF2F8', '#D3E4F0', '#A8C9E1', '#7BADD0', '#4F90BE', '#2F76A6', '#1D5F8A', '#184F73', '#133F5C', '#0E2F45');
/** Warm neutrals for borders and muted text. */
const warmGray = scale('#FAF8F2', '#F4F2EC', '#ECEDE8', '#D8DBD6', '#B4BAB5', '#8E968F', '#5A635D', '#3D4540', '#2A302C', '#1C211E');
/**
 * Dark "diamond" surfaces (design Round 20, MOTORHAVEN_ADMIN_ROUND20.css):
 * text #F4F0E4 · txt2 #C9D6CE · muted #8FAE9E · hairline ≈ cream 14% on green · s3 #1B4A33 ·
 * s2 #143726 (inputs) · s1 #0F2A1F (cards, Paper = dark[7]) · page #0B2118 (dark[8]) · sidebar end #081A12.
 */
const darkGreen = scale('#F4F0E4', '#C9D6CE', '#8FAE9E', '#6E8C7C', '#2F4A3D', '#1B4A33', '#143726', '#0F2A1F', '#0B2118', '#081A12');

/**
 * Mantine 6 paints every filled component's label `theme.white`. On the dark theme the primary
 * colour is gold, where white reads at 2:1 — filled primary parts take the green label instead.
 */
const filledOnGold = (theme: { colorScheme: string }, color: string | undefined, variant: string | undefined) =>
  theme.colorScheme === 'dark' && variant === 'filled' && (!color || color === 'gold');

export function motorhavenTheme(colorScheme: 'light' | 'dark'): MantineThemeOverride {
  const dark = colorScheme === 'dark';
  return {
    colorScheme,
    colors: { brand: brandGreen, gold: brandGold, blue: info, gray: warmGray, dark: darkGreen },
    primaryColor: dark ? 'gold' : 'brand',
    primaryShade: { light: 9, dark: 5 },
    white: '#FFFFFF',
    black: brand.ink,
    fontFamily: 'Montserrat, system-ui, -apple-system, sans-serif',
    fontFamilyMonospace: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    headings: { fontFamily: 'Montserrat, system-ui, sans-serif', fontWeight: 700 },
    globalStyles: (theme) => ({
      body: {
        backgroundColor: theme.colorScheme === 'dark' ? theme.colors.dark[8] : brand.paper,
        color: theme.colorScheme === 'dark' ? brand.cream : brand.ink,
      },
      // Large headings: Montserrat ExtraBold Italic, the lean of the logo.
      h1: { fontWeight: 800, fontStyle: 'italic' },
    }),
    defaultRadius: 'md',
    radius: { xs: '6px', sm: '8px', md: '10px', lg: '14px', xl: '16px' },
    components: {
      // Buttons (Round 20): bold labels; filled gold (dark) carries the green label, white on gold fails contrast.
      Button: {
        styles: (theme, params: { color?: string }, { variant }) => ({
          root: {
            fontWeight: 700,
            ...(theme.colorScheme === 'dark' && variant === 'filled' && (!params.color || params.color === 'gold')
              ? {
                  color: brand.green,
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,.45), 0 8px 20px -10px rgba(216,178,76,.7)',
                }
              : {}),
            ...(theme.colorScheme === 'light' && variant === 'filled' && (!params.color || params.color === 'brand')
              ? {
                  backgroundImage: 'linear-gradient(180deg, #1B4A33, #0F2A1F)',
                  boxShadow: 'inset 0 0 0 1px rgba(216,178,76,.55), 0 8px 22px -10px rgba(18,26,22,.22)',
                  // The gradient hides Mantine's hover background: lighten the paint instead.
                  '&:hover': { backgroundImage: 'linear-gradient(180deg, #236142, #143726)' },
                  '&:disabled, &[data-disabled]': { backgroundImage: 'none', boxShadow: 'none' },
                }
              : {}),
          },
        }),
      },
      // Cards and papers: hairline instead of a heavy border (Round 20 `.cd` / `.kpi`).
      Paper: {
        styles: (theme) => ({
          root: theme.colorScheme === 'dark' ? { borderColor: 'rgba(244,240,228,.08)' } : { borderColor: '#E6E3DA' },
        }),
      },
      Badge: {
        styles: (theme, params: { color?: string }, { variant }) => ({
          root: {
            fontWeight: 700,
            textTransform: 'none',
            letterSpacing: '.01em',
            ...(filledOnGold(theme, params.color, variant) ? { color: brand.green } : {}),
          },
        }),
      },
      ThemeIcon: {
        styles: (theme, params: { color?: string }, { variant }) => ({
          root: filledOnGold(theme, params.color, variant ?? 'filled') ? { color: brand.green } : {},
        }),
      },
      ActionIcon: {
        styles: (theme, params: { color?: string }, { variant }) => ({
          root: filledOnGold(theme, params.color, variant) ? { color: brand.green } : {},
        }),
      },
      Checkbox: {
        styles: (theme, params: { color?: string }) => ({
          icon: theme.colorScheme === 'dark' && (!params.color || params.color === 'gold') ? { color: brand.green } : {},
        }),
      },
    },
  };
}
