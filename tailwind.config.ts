import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#E4002B",
          50: "#FCE7EB",
          100: "#F9CDD6",
          600: "#C10025",
          700: "#9E001E"
        },
        ink: "#0B0B0C",
        muted: "#6B6B70"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"]
      },
      maxWidth: {
        page: "1280px"
      }
    }
  },
  plugins: []
};

export default config;
