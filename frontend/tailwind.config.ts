import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0f",
        panel: "#111118",
        line: "rgba(255,255,255,.08)",
        accent: "#00f5ff",
        accent2: "#ff0080",
        accent3: "#7c3aed",
        muted: "#64748b",
        text: "#f8fafc",
        neon: {
          cyan: "#00f5ff",
          pink: "#ff0080",
          purple: "#7c3aed",
          green: "#00ff88",
          blue: "#0066ff",
        },
      },
      boxShadow: {
        card: "0 18px 48px rgba(0,0,0,.35)",
      },
      borderRadius: {
        xl: "14px",
      },
          spacing: {
            'safe': 'env(safe-area-inset-bottom)',
            'safe-top': 'env(safe-area-inset-top)',
            'safe-left': 'env(safe-area-inset-left)',
            'safe-right': 'env(safe-area-inset-right)',
          },
    },
  },
  plugins: [],
};
export default config;
