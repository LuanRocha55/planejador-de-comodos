/** @type {import('tailwindcss').Config} */

// Esquadro: o "roxo" das classes antigas virou o azul de cianotipia (blueprint),
// com o amarelo do marca-texto de arquiteto como cor de destaque.
const cobalt = {
  50: '#eef4ff',
  100: '#dce7fd',
  200: '#bfd3fb',
  300: '#93b4f6',
  400: '#5f8bee',
  500: '#3a68e3',
  600: '#1f55c9',
  700: '#1b4c9e',
  800: '#143a7b',
  900: '#0e2a5c',
  950: '#091b3d',
};
const marker = {
  100: '#fff4cc',
  200: '#ffe99a',
  300: '#ffd95c',
  400: '#ffc83d',
  500: '#f5b014',
  600: '#d99400',
};

module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: { purple: cobalt, indigo: cobalt, cobalt, marker },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
