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
        paper: "#f4f1ea",
        ink: "#0a0a0a",
        signal: "#e5341f",
        smoke: "#e7e3d8",
        // Text opacity utilities will be generated via CSS
        // but we keep the base colors
      },
      fontFamily: {
        sans: ["'Inter'", "sans-serif"],
        display: ["'Anton'", "Impact", "sans-serif"],
        serif: ["'Archivo'", "sans-serif"],
      },
      spacing: {
        11: "2.75rem",
        12: "3rem",
      },
    },
  },
  plugins: [],
};