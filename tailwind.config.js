/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dbe7ff",
          200: "#bad0ff",
          300: "#8fb1ff",
          400: "#5f89ff",
          500: "#3b64f5",
          600: "#2a47db",
          700: "#2237b0",
          800: "#20308c",
          900: "#1e2b6f",
        },
      },
    },
  },
  plugins: [],
};
