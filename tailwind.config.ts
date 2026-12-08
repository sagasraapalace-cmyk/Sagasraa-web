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
        ivory: "var(--color-ivory)",
        porcelain: "var(--color-porcelain)",
        linen: "var(--color-linen)",
        sandstone: "var(--color-sandstone)",
        stone: "var(--color-stone)",
        charcoal: "var(--color-charcoal)",
        graphite: "var(--color-graphite)",
        taupe: "var(--color-taupe)",
        bronze: {
          DEFAULT: "var(--color-bronze)",
          deep: "var(--color-bronze-deep)",
        },
        champagne: {
          metal: "var(--color-champagne-metal)",
          mist: "var(--color-champagne-mist)",
        },
        walnut: {
          DEFAULT: "var(--color-walnut)",
          night: "var(--color-walnut-night)",
        },
        border: {
          DEFAULT: "var(--color-border)",
        },
        status: {
          success: "var(--color-success)",
          warning: "var(--color-warning)",
          error: "var(--color-error)",
        },
      },
      fontFamily: {
        didone: ["var(--font-display)", "Georgia", "Times New Roman", "serif"],
        display: ["var(--font-display)", "Georgia", "Times New Roman", "serif"],
        sans: ["var(--font-sans-ui)", "system-ui", "-apple-system", "sans-serif"],
      },
      maxWidth: {
        container: "1280px",
        prose: "68ch",
      },
      borderRadius: {
        brand: "var(--radius-brand)",
        card: "var(--radius-card)",
        control: "var(--radius-control)",
      },
      boxShadow: {
        soft: "0 2px 12px rgba(41, 37, 31, 0.05)",
        elevated: "0 10px 30px rgba(41, 37, 31, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
