/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Primary categorical slot ("Your Brand"). #6e56cf (light) / #8676e8 (dark)
        // validated as a pair via the dataviz skill's palette validator: CVD
        // separation, lightness band, and contrast vs surface all pass against
        // the sand/tan secondary slot below.
        brand: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c3b5fb",
          400: "#8676e8",
          500: "#7a68d6",
          600: "#6e56cf",
          700: "#5b45ac",
          800: "#493687",
          900: "#382a68",
        },
        // Secondary categorical slot ("Competitors"). #e0a458 (light) / #b87a3e
        // (dark) -- same validation pass as brand above.
        sand: {
          50: "#fdf6ec",
          100: "#faecd5",
          200: "#f4d9ab",
          300: "#e0a458",
          400: "#cf9049",
          500: "#b87a3e",
          600: "#9c6530",
          700: "#7d5027",
          800: "#5f3d1f",
          900: "#402917",
        },
      },
    },
  },
  plugins: [],
};
