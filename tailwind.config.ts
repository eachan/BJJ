import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        belt: {
          white: "#f8fafc",
          blue: "#2563eb",
          purple: "#7c3aed",
          brown: "#78350f",
          black: "#111827",
        },
      },
    },
  },
  plugins: [],
};

export default config;
