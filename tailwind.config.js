/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0F1B2B',
          50: '#F4F6F8',
          100: '#E4E9EE',
          200: '#C4CFDA',
          300: '#93A6BA',
          400: '#5C7189',
          500: '#38506B',
          600: '#233A52',
          700: '#182B3E',
          800: '#0F1B2B',
          900: '#0A1320',
          950: '#060B12',
        },
        ivory: {
          DEFAULT: '#F7F3EC',
          100: '#FFFFFF',
          200: '#FBF9F5',
          300: '#F7F3EC',
          400: '#EFE7D8',
        },
        brass: {
          DEFAULT: '#B08D57',
          50: '#F7F0E3',
          100: '#EEDFC4',
          200: '#DDC08C',
          300: '#CBA25A',
          400: '#B08D57',
          500: '#8F7040',
          600: '#6E5530',
          700: '#4D3B22',
        },
        pine: {
          DEFAULT: '#1F4B43',
          50: '#E7F0EE',
          100: '#C4DAD4',
          200: '#8FB6AB',
          300: '#5A9182',
          400: '#336D5F',
          500: '#1F4B43',
          600: '#173731',
          700: '#0F2521',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(15, 27, 43, 0.25)',
        card: '0 2px 10px -2px rgba(15, 27, 43, 0.12)',
        lift: '0 20px 40px -20px rgba(15, 27, 43, 0.35)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.5s ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
}
