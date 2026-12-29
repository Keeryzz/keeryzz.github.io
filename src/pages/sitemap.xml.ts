import type { APIRoute } from "astro";
import { entries, langs, sections, route } from "../data";
export const GET: APIRoute = ({ site }) => {
  const urls = langs.flatMap((lang) =>
    [
      ...sections,
      ...entries.filter((e) => e.lang === lang).map((e) => e.slug),
    ].map((s) => new URL(route(lang, s), site)),
  );
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.map((u) => "<url><loc>" + u + "</loc></url>").join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
};
