import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    // Runs the tests inside the real Workers runtime (workerd), using our Worker's config.
    // config: true reads cloudflare.config.ts, the same file cf dev and cf deploy use.
    cloudflareTest({
      config: true,
    }),
  ],
});
