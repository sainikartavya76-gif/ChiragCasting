/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        abyss: '#05070B',
        steelpanel: '#0D121B',
        chromeline: '#1C2636',
        ice: '#F6F8FB',
        frost: '#FFFFFF',
        iceborder: '#DCE3EC',
        ink: '#0B0F17',
        cobalt: '#2563EB',
        laser: '#38BDF8',
        slateink: '#526071',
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
