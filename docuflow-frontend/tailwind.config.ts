import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* ── Palette indigo DocuFlow (aligne CSS + composants) ── */
        brand: {
          50:  "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",  /* principal */
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b",
        },
        /* Fond panneau gauche */
        navy: {
          DEFAULT: "#0f1729",
          light:   "#151f38",
          dark:    "#080e1a",
        },
        /* Couleur d'accentuation secondaire */
        accent: {
          emerald: "#10b981",
          amber:   "#f59e0b",
          rose:    "#f43f5e",
        },
      },

      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },

      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },

      boxShadow: {
        /* Ombres douces pour les cartes */
        "card-light": "0 1px 3px 0 rgb(0 0 0 / 0.04), 0 8px 24px -4px rgb(0 0 0 / 0.06)",
        "card-dark":  "0 1px 3px 0 rgb(0 0 0 / 0.3),  0 8px 24px -4px rgb(0 0 0 / 0.4)",
        /* Glow indigo pour les boutons primaires */
        "brand-glow": "0 4px 16px -2px rgb(99 102 241 / 0.35)",
        "brand-glow-lg": "0 8px 32px -4px rgb(99 102 241 / 0.4)",
        /* Emerald pour le bouton créer compte */
        "emerald-glow": "0 4px 16px -2px rgb(16 185 129 / 0.35)",
      },

      backgroundImage: {
        /* Dégradé panneau gauche */
        "navy-gradient": "linear-gradient(135deg, #0f1729 0%, #111f3a 100%)",
        /* Dégradé bouton principal (fallback si on veut l'utiliser) */
        "brand-gradient": "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
      },

      animation: {
        /* Blob ambiant panneau gauche */
        "blob-slow":  "blob 12s ease-in-out infinite",
        /* Pulse léger pour les orbs */
        "orb":        "orb 8s ease-in-out infinite alternate",
        /* Gradient animé (conservé de l'original) */
        "gradient":   "gradient 8s ease infinite",
        /* Fade-in slide-up (auth cards) */
        "fade-up":    "fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        /* Shake pour erreur de formulaire */
        "shake":      "shake 0.35s ease-in-out",
      },

      keyframes: {
        blob: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%":      { transform: "translate(20px, -15px) scale(1.05)" },
          "66%":      { transform: "translate(-10px, 10px) scale(0.97)" },
        },
        orb: {
          "0%":   { opacity: "0.06", transform: "scale(1)" },
          "100%": { opacity: "0.12", transform: "scale(1.15)" },
        },
        gradient: {
          "0%, 100%": { "background-position": "0% 50%" },
          "50%":      { "background-position": "100% 50%" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%":      { transform: "translateX(-4px)" },
          "40%":      { transform: "translateX(4px)" },
          "60%":      { transform: "translateX(-3px)" },
          "80%":      { transform: "translateX(3px)" },
        },
      },

      transitionTimingFunction: {
        /* Easing Apple / Framer Motion */
        "spring": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;