/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1e40af",
        secondary: "#f59e0b",
        glass: "#ffffffcc",
        text: "#111827",
      },
      fontFamily: {
        sans: ["'Poppins'", "sans-serif"],
        serif: ["'Merriweather'", "serif"],
      },
      spacing: {
        11: "2.75rem",
        12: "3rem",
      },
    },
  },
  plugins: [],
};