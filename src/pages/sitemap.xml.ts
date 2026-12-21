import type { APIRoute } from "astro";
import { pageIntents } from "../data/search-intents";

export const GET: APIRoute = ({ site }) => {
  const entries = pageIntents.map(({ url }) => {
    const loc = new URL(url, site).href.replaceAll("&", "&amp;");
    return `  <url><loc>${loc}</loc></url>`;
  });

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
