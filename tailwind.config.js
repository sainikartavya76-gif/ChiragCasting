/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        spatialbg: '#0B1218',
        spatialpanel: '#121C24',
        spatialborder: 'rgba(255, 255, 255, 0.14)',
        limestone: '#EFECE6',
        stoneborder: '#D6D1C6',
        glassmist: '#E9ECE9',
        ink: '#111519',
        mutedink: '#535D68',
        tealforge: '#0D9488',
        mintglow: '#2DD4BF',
        oceanslate: '#0284C7',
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
