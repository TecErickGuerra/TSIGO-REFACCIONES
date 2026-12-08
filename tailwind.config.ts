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
        tsigo: {
          red: "#DC2626",
          darkred: "#991B1B",
          blue: "#1E3A8A",
          darkblue: "#0F172A",
          yellow: "#FBBF24",
          surface: "#F8FAFC",
        },
      },
    },
  },
  plugins: [],
};
export default config;
