/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/context/**/*.{js,jsx}",
    "../frontend/src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Official HeritageSmart Brand Palette Tokens
        brand: {
          midnight: "#17120F", // Primary Midnight (deep background)
          charcoal: "#211A16", // Deep Charcoal (elevated dark surfaces)
          gold: "#D99016",     // Heritage Gold (prestige, elegance)
          amber: "#F2B632",    // Golden Amber (glows, accents, warnings)
          orange: "#E85A16",   // Heritage Orange (actions, CTAs, interactive)
          ivory: "#F4E8CE",    // Warm Ivory (light mode page background, dark mode text)
          cream: "#FFF9EF",    // Soft Cream (light mode cards & elevated surfaces)
          muted: "#806A53",    // Muted Brown (subtle borders & metadata)
        },
        charcoal: {
          DEFAULT: "#17120F",
          800: "#211A16",
          900: "#17120F",
          950: "#120E0C",
        },
        ivory: {
          DEFAULT: "#F4E8CE",
          50: "#FFF9EF",
          100: "#FAF3E6",
          200: "#F4E8CE",
          300: "#E6D6BD",
          400: "#D4C0A2",
        },
        heritage: {
          orange: "#E85A16",
          gold: "#D99016",
          amber: "#F2B632",
          midnight: "#17120F",
          charcoal: "#211A16",
          ivory: "#F4E8CE",
          cream: "#FFF9EF",
          muted: "#806A53",
          green: "#2E5C43",
          darkgreen: "#1F4230",
          blue: "#263B4D",
        },
        sandstone: {
          50: "#FFF9EF",
          100: "#FAF3E6",
          200: "#F4E8CE",
          300: "#EADBBF",
          400: "#D8C3A0",
          500: "#B89D77",
          600: "#9C7E5A",
          700: "#806A53",
          800: "#5E4A37",
          900: "#3D2E20",
        },
        terracotta: {
          50: "#FDF6F0",
          100: "#FBE9DE",
          200: "#F7D4BE",
          300: "#F0B28F",
          400: "#EA8A57",
          500: "#E85A16",
          600: "#D04A0D",
          700: "#B03B0A",
          800: "#8F2E07",
          900: "#6F2305",
        },
        crowd: {
          low: "#22c55e",
          moderate: "#eab308",
          high: "#f97316",
          veryhigh: "#ef4444",
        },
        stone: {
          750: "#241f1b",
          850: "#1f1b18",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "gold-glow": "0 0 25px -5px rgba(217, 144, 22, 0.25)",
        "orange-glow": "0 0 25px -5px rgba(232, 90, 22, 0.25)",
        "warm-card": "0 4px 20px -2px rgba(33, 26, 22, 0.06)",
        "warm-elevated": "0 10px 30px -5px rgba(33, 26, 22, 0.12)",
      },
    },
  },
  plugins: [],
};
