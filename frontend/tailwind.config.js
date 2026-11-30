/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-cormorant)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        sand: '#FBF9F5',
        paper: '#F4F1EA',
        emerald: {
          deep: '#1B4332',
          hover: '#143326',
        },
        terracotta: '#B55438',
      },
    },
  },
  plugins: [],
};
