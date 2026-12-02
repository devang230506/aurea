import type { Config } from "tailwindcss";

const withAlpha = (rgbVar: string) => `rgb(var(${rgbVar}) / <alpha-value>)`;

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
        // Semantic Emerald & Ivory CSS-Variable Tokens (RGB-channel backed for Tailwind opacity modifiers)
        "theme-bg": withAlpha("--rgb-bg"),
        "theme-surface": withAlpha("--rgb-surface"),
        "theme-elevated": withAlpha("--rgb-elevated"),
        "theme-emerald": withAlpha("--rgb-emerald"),
        "theme-emerald-soft": withAlpha("--rgb-emerald-soft"),
        "theme-emerald-bright": withAlpha("--rgb-emerald-bright"),
        "theme-emerald-fg": withAlpha("--rgb-emerald-fg"),
        "theme-text": withAlpha("--rgb-text"),
        "theme-soft": withAlpha("--rgb-text-soft"),
        "theme-muted": withAlpha("--rgb-muted"),
        "theme-border": withAlpha("--rgb-border"),
        "theme-accent": withAlpha("--rgb-accent"),
        "theme-accent-text": withAlpha("--rgb-accent-text"),
        "theme-champagne-soft": withAlpha("--rgb-champagne-soft"),
        "theme-accent-fg": withAlpha("--rgb-accent-fg"),
        "theme-sale": withAlpha("--rgb-sale"),
        "theme-overlay": "var(--theme-overlay)",

        // Legacy & Sub-route AUREA tokens mapped to Emerald + Ivory system
        ink: withAlpha("--rgb-text"),
        "ink-soft": withAlpha("--rgb-text-soft"),
        gold: withAlpha("--rgb-accent"),
        "gold-light": withAlpha("--rgb-champagne-soft"),
        "gold-dark": withAlpha("--rgb-accent-text"),
        bg: withAlpha("--rgb-bg"),
        "bg-alt": withAlpha("--rgb-elevated"),
        line: withAlpha("--rgb-border"),
        card: withAlpha("--rgb-surface"),
        muted: withAlpha("--rgb-muted"),
        sale: withAlpha("--rgb-sale"),
      },
      fontFamily: {
        serif: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "fluid-h1": ["clamp(2.65rem, 5.4vw, 4.5rem)", { lineHeight: "1.02", letterSpacing: "-0.022em" }],
        "fluid-h2": ["clamp(1.95rem, 3.4vw, 2.95rem)", { lineHeight: "1.06", letterSpacing: "-0.015em" }],
        "fluid-h3": ["clamp(1.3rem, 1.9vw, 1.7rem)", { lineHeight: "1.18", letterSpacing: "-0.01em" }],
        "fluid-body": ["clamp(1rem, 1.05vw, 1.125rem)", { lineHeight: "1.65" }],
        "fluid-label": ["clamp(0.6875rem, 0.75vw, 0.75rem)", { lineHeight: "1.4", letterSpacing: "0.14em" }],
        "fluid-btn": ["clamp(0.75rem, 0.85vw, 0.84rem)", { lineHeight: "1.2", letterSpacing: "0.1em" }],
      },
      maxWidth: {
        container: "1280px",
        "container-wide": "1440px",
        measure: "58ch",
      },
      spacing: {
        "section-y": "clamp(4rem, 7.5vw, 8.5rem)",
        "grid-gap": "clamp(1rem, 2vw, 1.5rem)",
      },
      borderRadius: {
        btn: "14px",
        card: "22px",
        chip: "9999px",
        pill: "9999px",
      },
      boxShadow: {
        emerald: "0 18px 44px -18px rgba(11, 46, 38, 0.22)",
        "emerald-lg": "0 28px 60px -22px rgba(7, 26, 21, 0.34)",
        "gold-glow": "0 0 36px -8px rgba(201, 170, 107, 0.38)",
      },
      animation: {
        "slide-up": "slideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 4s ease-in-out infinite",
        marquee: "marquee 38s linear infinite",
        "caustic-drift": "causticDrift 9s ease-in-out infinite",
      },
      keyframes: {
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(22px)" },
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
        causticDrift: {
          "0%, 100%": { transform: "translateX(-35%) skewX(-16deg)", opacity: "0.08" },
          "50%": { transform: "translateX(125%) skewX(-16deg)", opacity: "0.22" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
