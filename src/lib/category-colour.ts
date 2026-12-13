// Each blog category takes one hue from the skill-graph palette (globals.css --poster-*), so a category reads
// the same on the filter, the card and the post.
const hues: Record<string, string> = {
  Technical: "--poster-cobalt",
  Career: "--poster-coral",
  Tutorial: "--poster-ochre",
};

/** inline style that sets --cat for .cat-chip / .cat-dot; unknown categories fall back to teal */
export const categoryStyle = (category: string) =>
  ({ "--cat": `var(${hues[category] ?? "--poster-sage"})` }) as React.CSSProperties;
