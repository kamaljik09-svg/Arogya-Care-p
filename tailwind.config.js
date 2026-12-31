// Teal ramp. Older pages use purple, blue and indigo classes; mapping them here keeps one brand colour.
const teal = { 50:'#eef7f5',100:'#d5ece8',200:'#addbd4',300:'#7cc3b9',400:'#4cc2b1',500:'#17877a',600:'#0f6b62',700:'#0b574f',800:'#0a4640',900:'#083733',950:'#04211e' };

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      colors: {
        teal, blue: teal, indigo: teal, violet: teal, purple: teal, fuchsia: teal,
        // Brand palette
        'health-teal': '#14b8a6',
        'health-emerald': '#10b981',
        'health-cyan': '#06b6d4',
        // Feature-specific
        'health-coral': '#f97316',
        'health-indigo': '#0f6b62',
        'health-purple': '#0a4640',
        'health-rose': '#f43f5e',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
};