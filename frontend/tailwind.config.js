/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          default: '#f5f2ef',
          subtle: 'rgba(255, 255, 255, 0.48)',
          inset: 'rgba(255, 255, 255, 0.28)',
        },
        border: {
          default: 'rgba(255, 255, 255, 0.7)',
          muted: 'rgba(107, 92, 82, 0.16)',
          subtle: 'rgba(255, 255, 255, 0.45)',
        },
        fg: {
          default: '#1e293b',
          muted: '#716b68',
          subtle: '#9a918c',
        },
        accent: {
          primary: '#a66f4d',
          focus: '#8f5b3e',
          hover: '#74472f',
          subtle: '#f1e4dc',
        },
        severity: {
          critical: '#f85149',
          high: '#db6d28',
          medium: '#d29922',
          low: '#3fb950',
          info: '#58a6ff',
        },
      },
      fontFamily: {
        mono: [
          '"Helvetica Neue"',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Helvetica Neue"',
          'Segoe UI',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
