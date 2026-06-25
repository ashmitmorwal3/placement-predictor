import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        canvas: "#f6f8fb",
        line: "#dbe3ef",
        brand: "#0f766e",
        amber: "#b45309",
        danger: "#b91c1c"
      },
      boxShadow: {
        panel: "0 12px 30px rgba(23, 32, 51, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
