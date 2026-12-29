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
/** Dark surfaces: Mantine reads dark[7] as the page, dark[6] as cards and inputs, dark[0] as text. */
const darkGreen = scale('#F4F0E4', '#DCE3DE', '#A9C4B5', '#86A596', '#2F5A45', '#236142', '#143726', '#0F2A1F', '#0B2118', '#081A12');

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
        backgroundColor: theme.colorScheme === 'dark' ? theme.colors.dark[7] : brand.paper,
        color: theme.colorScheme === 'dark' ? brand.cream : brand.ink,
      },
      // Large headings: Montserrat ExtraBold Italic, the lean of the logo.
      h1: { fontWeight: 800, fontStyle: 'italic' },
    }),
    components: {
      // Filled buttons on gold (dark theme) need the green label: white on gold fails contrast.
      Button: {
        styles: (theme, params: { color?: string }, { variant }) => ({
          root:
            theme.colorScheme === 'dark' && variant === 'filled' && (!params.color || params.color === 'gold')
              ? { color: brand.green }
              : {},
        }),
      },
    },
  };
}
