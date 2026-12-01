import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Unified Theme CSS Variable Tokens (Light Ivory Default + Dark Mode)
        "theme-bg": "var(--theme-bg)",
        "theme-surface": "var(--theme-surface)",
        "theme-elevated": "var(--theme-elevated)",
        "theme-text": "var(--theme-text)",
        "theme-soft": "var(--theme-text-soft)",
        "theme-muted": "var(--theme-muted)",
        "theme-border": "var(--theme-border)",
        "theme-accent": "var(--theme-accent)",
        "theme-accent-fg": "var(--theme-accent-fg)",
        "theme-sale": "var(--theme-sale)",
        "theme-overlay": "var(--theme-overlay)",

        // Legacy & Sub-route AUREA tokens mapped seamlessly to theme variables
        ink: "var(--aurea-ink)",
        "ink-soft": "var(--aurea-ink-soft)",
        gold: "#8a6d3b",
        "gold-light": "#d4b87c",
        "gold-dark": "#73582c",
        bg: "var(--aurea-bg)",
        "bg-alt": "var(--aurea-bg-alt)",
        line: "var(--aurea-line)",
        card: "var(--aurea-card)",
        muted: "var(--aurea-muted)",
        sale: "var(--theme-sale)",
      },
      fontFamily: {
        serif: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "fluid-h1": ["clamp(2.5rem, 5vw, 4.25rem)", { lineHeight: "1.04", letterSpacing: "-0.02em" }],
        "fluid-h2": ["clamp(1.85rem, 3.2vw, 2.75rem)", { lineHeight: "1.08", letterSpacing: "-0.015em" }],
        "fluid-h3": ["clamp(1.25rem, 1.8vw, 1.625rem)", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "fluid-body": ["clamp(1rem, 1.1vw, 1.125rem)", { lineHeight: "1.6" }],
        "fluid-label": ["clamp(0.6875rem, 0.75vw, 0.75rem)", { lineHeight: "1.4", letterSpacing: "0.12em" }],
        "fluid-btn": ["clamp(0.8125rem, 0.9vw, 0.875rem)", { lineHeight: "1.2", letterSpacing: "0.04em" }],
      },
      maxWidth: {
        container: "1280px",
        measure: "60ch",
      },
      spacing: {
        // 8-pt rhythm tokens
        "section-y": "clamp(4rem, 7vw, 7rem)", // 64px mobile -> 112px desktop
        "grid-gap": "clamp(1rem, 2vw, 1.5rem)", // 16px -> 24px
      },
      borderRadius: {
        btn: "8px",
        card: "12px",
        chip: "9999px",
      },
      animation: {
        "slide-up": "slideUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fadeIn 0.25s ease-out both",
        shimmer: "shimmer 3.5s ease-in-out infinite",
        marquee: "marquee 36s linear infinite",
      },
      keyframes: {
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
