import { entries, route, langs, labels, sections, profile } from "../data";
export function GET() {
  return Response.json(
    langs.flatMap((lang) => [
      ...sections.map((slug, i) => ({
        lang,
        title: labels(lang === "en")[i],
        url: route(lang, slug),
        text: [0, 5].includes(i) ? profile(lang === "en").values.join(" ") : "",
      })),
      ...entries
        .filter((e) => e.lang === lang)
        .map((e) => ({
          lang,
          url: route(lang, e.slug),
          title: e.title,
          category: e.category,
          text: [
            e.category,
            ...e.tags,
            e.summary,
            e.mod
              .rawContent()
              .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
              .replace(/[|#*`>]+/g, " ")
              .replace(/\s+/g, " "),
          ].join(" "),
        })),
    ]),
  );
}
