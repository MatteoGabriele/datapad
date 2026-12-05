import { defineConfig } from "vite-plus/pack";

export default defineConfig({
  entry: ["src/index.ts", "src/debug.ts", "src/adapters/supabase.ts"],
  dts: {
    generator: "tsgo",
  },
  exports: true,
  // ...config options
});
