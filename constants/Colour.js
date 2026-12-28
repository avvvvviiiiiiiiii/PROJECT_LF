// ─── Colour System — Soft Teal × Warm Sand (with contrast fix) ──────────
// Style: Soft aesthetic but with proper visibility + hierarchy

export const LIGHT_THEME = {
    background: '#f7f5f2',
    surface: '#ffffff',           // clean surface for contrast
    textPrimary: '#1f1f1f',
    textSecondary: '#6f6a64',
    primary: '#6EC2B8',           // soft teal (main brand)
    lightPrimary: '#E6F4F2',
    secondary: '#D4A373',         // darker warm camel
    lightSecondary: '#F3E9DC',
    accent: '#4FA69C',            // deeper teal accent
    border: '#e6dfd7',
    error: '#e57373',
    warning: '#D4A373',
    success: '#81b29a',
    glass: 'rgba(255, 255, 255, 0.6)',
    glassBorder: 'rgba(0, 0, 0, 0.06)',
    floatingIcon: 'rgba(110, 194, 184, 0.15)',
    gradients: {
        primary: ['#7FD1C6', '#6EC2B8'],
        secondary: ['#E6B980', '#D4A373'],
        success: ['#81b29a', '#b7d3c0'],
        warning: ['#E6B980', '#F2D3A7'],
        surface: ['#ffffff', '#f1ede8'],
        background: ['#f7f5f2', '#ede7df'],
        hero: ['#7FD1C6', '#89C5C0'],
        accent: ['#E6B980', '#6EC2B8'],
    }
}

export const DARK_THEME = {
    background: '#1c1a18',
    surface: '#2a2623',
    textPrimary: '#f5f5f4',
    textSecondary: '#c7c2bc',
    primary: '#6EC2B8',
    lightPrimary: 'rgba(110, 194, 184, 0.2)',
    secondary: '#D4A373',
    lightSecondary: 'rgba(212, 163, 115, 0.2)',
    accent: '#4FA69C',
    border: '#f5f5f4',
    error: '#e57373',
    warning: '#D4A373',
    success: '#81b29a',
    glass: 'rgba(255, 255, 255, 0.05)',
    glassBorder: 'rgba(255, 255, 255, 0.08)',
    floatingIcon: 'rgba(110, 194, 184, 0.12)',
    gradients: {
        primary: ['#7FD1C6', '#6EC2B8'],
        secondary: ['#E6B980', '#D4A373'],
        success: ['#81b29a', '#b7d3c0'],
        warning: ['#E6B980', '#D4A373'],
        surface: ['#2a2623', '#3a342f'],
        background: ['#1c1a18', '#2a2623'],
        hero: ['#6EC2B8', '#89C5C0'],
        accent: ['#E6B980', '#6EC2B8'],
    }
}

// Helper: pick the right theme object based on isLight boolean
export const getTheme = (isLight) => isLight ? LIGHT_THEME : DARK_THEME