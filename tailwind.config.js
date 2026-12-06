/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#0E0E10',
        page: '#141415',
        card: '#19191B',
        raised: '#232325',
        hover: '#2B2B2F',
        ink: {
          primary: '#EDEDEC',
          secondary: '#A1A1A6',
          muted: '#85858B',
        },
        accent: {
          anime: '#E5484D',
          movie: '#5B8DEF',
          positive: '#4CC38A',
          negative: '#E5484D',
        },
        surface: {
          dark: '#141415',
          card: '#19191B',
          border: 'rgba(237, 237, 236, 0.08)',
          hover: '#232325',
        },
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
