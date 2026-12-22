/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#8B1A1A', light: '#A52020', dark: '#6B1313' },
        cream: { DEFAULT: '#F5F0E8', dark: '#E8E0D0' },
        charcoal: { DEFAULT: '#2C2C2C', light: '#444' },
      },
      fontFamily: {
        serif: ['Georgia', 'Times New Roman', 'serif'],
        sans: ['Trebuchet MS', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
