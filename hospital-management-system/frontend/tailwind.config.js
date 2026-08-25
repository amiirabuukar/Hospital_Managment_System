/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0A1128',
          900: '#0F1B4C',
          800: '#141E3C',
        },
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          400: '#5B79E8',
          500: '#3B5BDB',
          600: '#2F4BC7',
          700: '#263FA8',
          800: '#1F3489',
        },
        teal: {
          50: '#ECFDF9',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(16, 24, 40, 0.06), 0 1px 2px rgba(16, 24, 40, 0.04)',
        soft: '0 8px 24px -8px rgba(15, 27, 76, 0.18)',
        glow: '0 0 0 4px rgba(59, 91, 219, 0.12)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #2F4BC7 0%, #3B5BDB 55%, #14B8A6 100%)',
        'navy-gradient': 'linear-gradient(160deg, #0A1128 0%, #0F1B4C 55%, #141E3C 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
