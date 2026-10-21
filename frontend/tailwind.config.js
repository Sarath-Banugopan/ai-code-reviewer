/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          default: '#0d1117',
          subtle: '#161b22',
          inset: '#010409',
        },
        border: {
          default: '#30363d',
          muted: '#21262d',
          subtle: 'rgba(240, 246, 252, 0.1)',
        },
        fg: {
          default: '#e6edf3',
          muted: '#848d97',
          subtle: '#656c76',
        },
        accent: {
          primary: '#2f81f7',
          focus: '#388bfd',
          hover: '#58a6ff',
          subtle: '#121d2f',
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
          'ui-monospace',
          'SFMono-Regular',
          'SF Mono',
          'Menlo',
          'Consolas',
          'Liberation Mono',
          'monospace',
        ],
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Noto Sans',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
