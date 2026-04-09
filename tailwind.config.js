/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0f172a",
        panel: "#111c34",
        accent: "#22c55e",
        alert: "#ef4444",
        warning: "#f59e0b",
        info: "#38bdf8"
      },
      boxShadow: {
        soft: "0 20px 60px rgba(15, 23, 42, 0.35)"
      }
    }
  },
  plugins: []
};
