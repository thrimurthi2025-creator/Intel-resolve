/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0f172a", // Deep Slate/Navy
          light: "#1e293b", // Lighter Slate for cards
          dark: "#020617",
        },
        secondary: {
          DEFAULT: "#3b82f6", // Clean Professional Blue
          light: "#60a5fa",
          dark: "#2563eb",
        },
        accent: {
          DEFAULT: "#10b981", // Crisp Emerald Green for success/actions
          light: "#34d399",
          dark: "#059669",
        },
        neutral: {
          DEFAULT: "#334155", // Slate Gray
          light: "#475569",
          dark: "#1e293b",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        serif: ["Merriweather", "serif"], // Official look
      },
      backgroundImage: {
        "kerala-pattern":
          "url('https://www.transparenttextures.com/patterns/cubes.png')", // Subtle texture if needed
      },
    },
  },
  plugins: [],
};
