/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF8F5",
        surface: "#FFFFFF",
        hairline: "#E7E2DA",
        ink: "#18181B",
        copper: { DEFAULT: "#C25934", dark: "#A8482A", tint: "#FBEEE8" },
        sage: { DEFAULT: "#3F6212", tint: "#ECFCCB" },
        stone: { DEFAULT: "#71717A", tint: "#F4F1EA" },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 10px 30px -10px rgba(24, 24, 27, 0.08)",
        lift: "0 18px 40px -14px rgba(24, 24, 27, 0.18)",
      },
    },
  },
  plugins: [],
};
