import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07090d",
        panel: "#0d1118",
        panel2: "#121823",
        line: "#1d2635",
        muted: "#8794a8",
        accent: "#58e1c4",
        accent2: "#7aa2ff",
        warn: "#f0b46b",
        danger: "#f2748b",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
