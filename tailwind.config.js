/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./frontend/src/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./frontend/app/**/*.{js,jsx,ts,tsx}",
    "./frontend/components/**/*.{js,jsx,ts,tsx}",
    "./frontend/context/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: "#171411",
          900: "#171411",
          950: "#0f0d0b",
        },
        ivory: {
          DEFAULT: "#E8DFD0",
          50: "#FAF6F0",
          100: "#F4ECE0",
          200: "#E8DFD0",
          300: "#D8CCBA",
        },
        heritage: {
          orange: "#D85A25",
          gold: "#C69A45",
          green: "#3E5F4A",
          darkgreen: "#2E5045",
          blue: "#2C3E50",
          charcoal: "#171411",
          ivory: "#E8DFD0",
        },
        sandstone: {
          50: "#faf6f0",
          100: "#f4ebe0",
          200: "#e8d7c0",
          300: "#dac09e",
          400: "#caa47b",
          500: "#ba8b5f",
          600: "#aa7751",
          700: "#8e5f43",
          800: "#734e3a",
          900: "#5e4031",
        },
        terracotta: {
          50: "#fdf5f2",
          100: "#fce9e2",
          200: "#fad5c8",
          300: "#f5b7a3",
          400: "#ee8e70",
          500: "#e0633c",
          600: "#c84c27",
          700: "#a63c1e",
          800: "#87341d",
          900: "#6f2e1c",
        },
        crowd: {
          low: "#22c55e",
          moderate: "#eab308",
          high: "#f97316",
          veryhigh: "#ef4444",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
