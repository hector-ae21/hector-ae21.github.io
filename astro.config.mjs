import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://hector-ae21.github.io",
  output: "static",
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
});
