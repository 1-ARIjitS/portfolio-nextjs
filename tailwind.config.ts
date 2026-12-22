import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}", "./content/**/*.mdx"],
  theme: {
    extend: {
      colors: Object.fromEntries(
        ["background", "foreground", "card", "secondary", "tone", "muted-foreground", "border", "signal", "plate"].map((name) => [
          name,
          `hsl(var(--${name}) / <alpha-value>)`,
        ])
      ),
      borderColor: { DEFAULT: "hsl(var(--border))" },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
};

export default config;
