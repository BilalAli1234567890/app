/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        manrope: ['Manrope', 'sans-serif'],
        playfair: ['Playfair Display', 'serif'],
      },
      colors: {
        border: '#1e293b',
        input: '#1e293b',
        ring: '#D4AF37',
        background: '#02040a',
        foreground: '#f8fafc',
        primary: {
          DEFAULT: '#D4AF37',
          foreground: '#02040a',
        },
        secondary: {
          DEFAULT: '#0F5C69',
          foreground: '#f8fafc',
        },
        destructive: {
          DEFAULT: '#7f1d1d',
          foreground: '#f8fafc',
        },
        muted: {
          DEFAULT: '#1e293b',
          foreground: '#94a3b8',
        },
        accent: {
          DEFAULT: '#1e293b',
          foreground: '#f8fafc',
        },
        popover: {
          DEFAULT: '#05080f',
          foreground: '#f8fafc',
        },
        card: {
          DEFAULT: '#0a0f1a',
          foreground: '#f8fafc',
        },
      },
      borderRadius: {
        lg: '0px',
        md: '0px',
        sm: '0px',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.7s ease-out',
        'slide-up': 'slide-up 0.7s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};