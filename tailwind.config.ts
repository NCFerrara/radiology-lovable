import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Custom dashboard colors using CSS vars directly
        surface: "var(--clr-bg-primary)",
        "surface-alt": "var(--clr-bg-secondary)",
        "surface-elevated": "var(--clr-bg-elevated)",
        "surface-tertiary": "var(--clr-bg-tertiary)",
        content: "var(--clr-text-primary)",
        "content-secondary": "var(--clr-text-secondary)",
        "content-muted": "var(--clr-text-muted)",
        "clr-accent": "var(--clr-accent)",
        "accent-hover": "var(--clr-accent-hover)",
        "accent-muted": "var(--clr-accent-muted)",
        highlight: "var(--clr-highlight)",
        edge: "var(--clr-border)",
        "edge-muted": "var(--clr-border-muted)",
        critical: "var(--clr-critical)",
        warning: "var(--clr-warning)",
        success: "var(--clr-success)",
        info: "var(--clr-info)",
        overcall: "var(--clr-overcall)",
        undercall: "var(--clr-undercall)",
        clean: "var(--clr-clean)",
        posterior: "var(--clr-posterior)",
        baseline: "var(--clr-baseline)",
        sensitivity: "var(--clr-sensitivity)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
