import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#06121B",
          950: "#040D14",
          900: "#06121B",
          850: "#081924",
          800: "#0B2231",
          700: "#10303F",
          600: "#1A4354",
        },
        teal: {
          DEFAULT: "#0FA6A0",
          bright: "#2CC9BE",
          deep: "#0A6E6C",
          ink: "#063B3D",
        },
        ivory: {
          DEFAULT: "#F3EFE6",
          soft: "#F8F6F0",
          deep: "#E9E3D5",
        },
        silver: {
          DEFAULT: "#9BA7B0",
          dark: "#6E7C87",
        },
        ice: "#D7ECF4",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
      },
      letterSpacing: {
        label: "0.22em",
        tightest: "-0.045em",
      },
      screens: {
        xs: "420px",
        "3xl": "1800px",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
        power: "cubic-bezier(0.65, 0, 0.35, 1)",
      },
      zIndex: {
        nav: "50",
        overlay: "70",
        intro: "90",
      },
    },
  },
  plugins: [],
};

export default config;
