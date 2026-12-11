/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#EEF5F1",
          100: "#D5E6DC",
          200: "#ABCDB9",
          300: "#7CB093",
          400: "#51916E",
          500: "#347553",
          600: "#265C41",
          700: "#1E4A35",
          800: "#1B4332",
          900: "#143326",
          950: "#0B1F17",
        },
        emerald: {
          50: "#ECFDF5",
          100: "#D1FAE5",
          500: "#10B981",
          600: "#1F7A4C",
          700: "#18633D",
          800: "#145032",
        },
        ivory: {
          50: "#FCFBF7",
          100: "#FAF7F0",
          200: "#F3EDE0",
          300: "#E6DEC8",
          400: "#D2C6A6",
        },
        saffron: {
          50: "#FFFBEB",
          100: "#FEF3C7",
          400: "#F59E0B",
          500: "#D97706",
          600: "#B45309",
          700: "#92400E",
        },
      },
      fontFamily: {
        sans: [
          '"Inter"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Telugu"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        heading: [
          '"Manrope"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Telugu"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        serif: ['"Manrope"', '"Noto Sans Devanagari"', '"Noto Sans Telugu"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(20, 51, 38, 0.08), 0 1px 4px -1px rgba(20, 51, 38, 0.04)",
      },
    },
  },
  plugins: [],
};
