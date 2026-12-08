/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        titanium: '#F3F1EC',
        bone: '#FAF9F6',
        hairline: '#D6D2C9',
        ink: '#101316',
        slatewood: '#181C21',
        gunmetal: '#232931',
        bronze: '#B84A14',
        ember: '#D95D1F',
        alloy: '#49535E',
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
