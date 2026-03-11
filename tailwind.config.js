/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#f6d36a',
          400: '#e8b84d',
          500: '#C9A84C',
          600: '#B8860B',
          700: '#92660a',
          800: '#78520c',
          900: '#63420d',
        },
        elite: {
          black:  '#080808',
          dark:   '#0E0E0E',
          card:   '#141414',
          border: '#2A2A2A',
          muted:  '#3A3A3A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C9A84C 0%, #FFD700 50%, #B8860B 100%)',
        'dark-gradient': 'linear-gradient(180deg, #080808 0%, #0E0E0E 100%)',
        'card-gradient': 'linear-gradient(145deg, #1A1A1A 0%, #111111 100%)',
        'gold-radial':   'radial-gradient(ellipse at center, rgba(201,168,76,0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        'gold':      '0 0 20px rgba(201,168,76,0.25), 0 4px 24px rgba(0,0,0,0.6)',
        'gold-lg':   '0 0 40px rgba(201,168,76,0.3), 0 8px 40px rgba(0,0,0,0.8)',
        'gold-glow': '0 0 60px rgba(201,168,76,0.4)',
        'inner-gold':'inset 0 1px 0 rgba(201,168,76,0.2)',
      },
      animation: {
        'gold-pulse': 'goldPulse 2s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'shimmer':    'shimmer 2.5s linear infinite',
        'fade-up':    'fadeUp 0.6s ease-out forwards',
      },
      keyframes: {
        goldPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(201,168,76,0.3)' },
          '50%':      { boxShadow: '0 0 60px rgba(201,168,76,0.6)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
