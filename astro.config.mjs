import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://unitconverterbase.com",
  output: "static",
  trailingSlash: "always",
  integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith("/embed/") })],
  vite: { plugins: [tailwindcss()] },
});
