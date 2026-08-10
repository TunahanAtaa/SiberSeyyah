import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        slate: {
          50: 'var(--slate-50)',
          100: 'var(--slate-100)',
          200: 'var(--slate-200)',
          300: 'var(--slate-300)',
          400: 'var(--slate-400)',
          500: 'var(--slate-500)',
          600: 'var(--slate-600)',
          700: 'var(--slate-700)',
          800: 'var(--slate-800)',
          900: 'var(--slate-900)',
          950: 'var(--slate-950)',
        },
        // Primary accent
        accent: {
          DEFAULT: '#F59E0B', // Amber
          hover: '#D97706',
          pressed: '#B45309',
          muted: 'rgba(245, 158, 11, 0.12)',
        },
        // Semantic
        success: '#10B981',
        warning: '#F59E0B',
        critical: '#EF4444',
        info: '#38BDF8',
        bginset: 'var(--bg-inset)',
        // Keep backward compat for indigo references that may remain
        indigo: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
      },
      animation: {
        'scan-line': 'scan 2.5s linear infinite',
      },
      keyframes: {
        scan: {
          '0%': { top: '-5%' },
          '100%': { top: '105%' }
        }
      }
    }
  },
  plugins: [
    plugin(function({ addVariant }) {
      addVariant('light-theme', '.light-theme &');
    })
  ],
}
