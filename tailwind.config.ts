import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./pages/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#0b0f19",
        panel: "#111827",
        accent: {
          DEFAULT: "#10a37f",
          muted: "#8fe1c3",
        },
        subtle: "#1f2937",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(16,163,127,0.4), 0 10px 40px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
