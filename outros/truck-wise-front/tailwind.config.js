/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // <-- AQUI! Fora do theme e antes do content.
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}