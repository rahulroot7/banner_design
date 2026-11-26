/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          300: '#9FB3C8',
          400: '#627D98',
          500: '#486581',
          600: '#334E68',
          700: '#243B53',
          800: '#102A43',
          900: '#0B2545',
          950: '#071527',
        },
        brand: {
          blue: '#0B2545',
          navy: '#081D35',
          primary: '#134074',
          accent: '#2563EB',
          orange: '#FF6B35',
          orangeDark: '#E8590C',
          gold: '#F59E0B',
          surface: '#F8FAFC',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Poppins', 'Inter', 'sans-serif'],
        hindi: ['"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(11, 37, 69, 0.08)',
        'card': '0 10px 30px -4px rgba(11, 37, 69, 0.1)',
        'elevated': '0 20px 40px -10px rgba(11, 37, 69, 0.15)',
      }
    },
  },
  plugins: [],
}
