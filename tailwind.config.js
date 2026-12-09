/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        noir: "#0c0c0c",
        coal: "#141414",
        slate2: "#1c1c1c",
        off: "#f5f5f0",
        lime: "#c4ff00",
        primary: "#c4ff00",
        secondary: "#0c0c0c",
        glass: "#141414",
        text: "#f5f5f0",
      },
      fontFamily: {
        sans: ["'Poppins'", "sans-serif"],
        serif: ["'Archivo'", "sans-serif"],
        display: ["'Anton'", "Impact", "sans-serif"],
      },
      spacing: {
        11: "2.75rem",
        12: "3rem",
      },
    },
  },
  plugins: [],
};