/**
 * Centralized Typography System Tokens & Semantic Presets
 * Mirrors src/theme/typography.css so React/TypeScript components can consume
 * standardized typography styles consistently across all modules.
 */

export const TYPOGRAPHY_TOKENS = {
  fontFamily: {
    base: 'var(--font-family-base)',
    heading: 'var(--font-family-heading)',
    mono: 'var(--font-family-mono)'
  },
  size: {
    display: 'var(--type-size-display)',
    h1: 'var(--type-size-h1)',
    h2: 'var(--type-size-h2)',
    h3: 'var(--type-size-h3)',
    h4: 'var(--type-size-h4)',
    body: 'var(--type-size-body)',
    bodySm: 'var(--type-size-body-sm)',
    label: 'var(--type-size-label)',
    caption: 'var(--type-size-caption)',
    micro: 'var(--type-size-micro)'
  },
  lineHeight: {
    display: 'var(--type-leading-display)',
    h1: 'var(--type-leading-h1)',
    h2: 'var(--type-leading-h2)',
    h3: 'var(--type-leading-h3)',
    h4: 'var(--type-leading-h4)',
    body: 'var(--type-leading-body)',
    bodySm: 'var(--type-leading-body-sm)',
    label: 'var(--type-leading-label)',
    caption: 'var(--type-leading-caption)',
    micro: 'var(--type-leading-micro)'
  },
  weight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700
  },
  letterSpacing: {
    display: 'var(--type-tracking-display)',
    heading: 'var(--type-tracking-heading)',
    subheading: 'var(--type-tracking-subheading)',
    normal: 'var(--type-tracking-normal)',
    label: 'var(--type-tracking-label)',
    uppercase: 'var(--type-tracking-uppercase)'
  }
} as const;

export const TYPOGRAPHY_CLASSES = {
  display: 'type-display',
  h1: 'type-h1',
  h2: 'type-h2',
  h3: 'type-h3',
  h4: 'type-h4',
  subheading: 'type-subheading',
  body: 'type-body',
  bodySm: 'type-body-sm',
  label: 'type-label',
  caption: 'type-caption',
  micro: 'type-micro',
  button: 'type-button',
  input: 'type-input',
  tableHeader: 'type-table-header',
  tableCell: 'type-table-cell',
  navItem: 'type-nav'
} as const;

export type TypographyVariant = keyof typeof TYPOGRAPHY_CLASSES;
