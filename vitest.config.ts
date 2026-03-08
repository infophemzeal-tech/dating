import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Raise the warning threshold slightly so only truly large chunks warn
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          // ── Core React runtime ──────────────────────────────────────────
          "vendor-react": ["react", "react-dom", "react-router-dom"],

          // ── Supabase (large on its own) ─────────────────────────────────
          "vendor-supabase": ["@supabase/supabase-js"],

          // ── All Radix UI primitives together ────────────────────────────
          "vendor-radix": [
            "@radix-ui/react-accordion",
            "@radix-ui/react-alert-dialog",
            "@radix-ui/react-aspect-ratio",
            "@radix-ui/react-avatar",
            "@radix-ui/react-checkbox",
            "@radix-ui/react-collapsible",
            "@radix-ui/react-context-menu",
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-hover-card",
            "@radix-ui/react-label",
            "@radix-ui/react-menubar",
            "@radix-ui/react-navigation-menu",
            "@radix-ui/react-popover",
            "@radix-ui/react-progress",
            "@radix-ui/react-radio-group",
            "@radix-ui/react-scroll-area",
            "@radix-ui/react-select",
            "@radix-ui/react-separator",
            "@radix-ui/react-slider",
            "@radix-ui/react-slot",
            "@radix-ui/react-switch",
            "@radix-ui/react-tabs",
            "@radix-ui/react-toast",
            "@radix-ui/react-toggle",
            "@radix-ui/react-toggle-group",
            "@radix-ui/react-tooltip",
          ],

          // ── Animation (framer-motion is heavy) ──────────────────────────
          "vendor-motion": ["framer-motion"],

          // ── Charts (recharts + its deps) ────────────────────────────────
          "vendor-charts": ["recharts"],

          // ── Icons ────────────────────────────────────────────────────────
          "vendor-icons": ["lucide-react"],

          // ── Forms + validation ───────────────────────────────────────────
          "vendor-forms": [
            "react-hook-form",
            "@hookform/resolvers",
            "zod",
          ],

          // ── Misc utilities ───────────────────────────────────────────────
          "vendor-utils": [
            "clsx",
            "tailwind-merge",
            "class-variance-authority",
            "date-fns",
            "sonner",
            "next-themes",
            "@tanstack/react-query",
          ],
        },
      },
    },
  },
}));