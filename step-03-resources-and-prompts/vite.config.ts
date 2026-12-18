import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// cf builds the Worker with Vite; the Cloudflare plugin reads cloudflare.config.ts.
export default defineConfig({
  plugins: [cloudflare()],
});
