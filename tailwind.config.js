/** @type {import('tailwindcss').Config} */

// Esquadro: o "roxo" das classes antigas virou o azul cobalto do lápis de desenho técnico.
const cobalt = {
  50: '#f0f3fe',
  100: '#dee5fc',
  200: '#c4d0fa',
  300: '#9bb0f6',
  400: '#6b86f0',
  500: '#4561e8',
  600: '#2c45d9',
  700: '#2437b8',
  800: '#222f94',
  900: '#212d74',
  950: '#171c45',
};

module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: { purple: cobalt, indigo: cobalt, cobalt },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
