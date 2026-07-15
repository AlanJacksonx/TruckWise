/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', 
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6fbf4',
          100: '#c2f6e4',
          200: '#8df1cc',
          300: '#4ee8af',
          400: '#00B37E', 
          500: '#00DB99', // Mobile primary
          600: '#00875F', // Mobile hover
          700: '#006c4e',
          800: '#035640',
          900: '#034736',
          950: '#01281f',
        },
        zinc: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#121214', // Mobile surface
          950: '#000000', // Mobile background
        }
      }
    },
  },
  plugins: [],
}