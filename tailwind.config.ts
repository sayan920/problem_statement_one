import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        jammie: {
          red: "#FF2E3B",
          "red-dark": "#D91B28",
          cream: "#FFF7EC",
          "cream-deep": "#F6E9D5",
          ink: "#121212",
          charcoal: "#1E1E1E",
          acid: "#D7FF3F",
          cobalt: "#2952FF",
          coral: "#FF6B4A",
        },
      },
      fontFamily: {
        display: ["var(--font-syne)", "system-ui", "sans-serif"],
        sans: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        brutal: "4px 4px 0px 0px #121212",
        "brutal-lg": "6px 6px 0px 0px #121212",
        "brutal-sm": "2px 2px 0px 0px #121212",
      },
    },
  },
  plugins: [],
};

export default config;
