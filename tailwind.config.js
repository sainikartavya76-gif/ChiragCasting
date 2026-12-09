/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0F172A',
        canvas: '#E6ECF3',
        alabaster: '#F4F6FA',
        pearl: '#FFFFFF',
        stone: '#CBD5E1',
        ink: '#0F172A',
        ash: '#475569',
        cobalt: '#1D4ED8',
        cobaltdark: '#1E3A8A',
        skyaccent: '#0284C7',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
