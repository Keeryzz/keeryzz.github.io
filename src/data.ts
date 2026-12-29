import type { MarkdownInstance } from "astro";
export const base = import.meta.env.BASE_URL.replace(/\/$/, "") + "/";
export const sections = ["", "research", "projects", "blog", "notes", "about"];
export const brand = "Agent Notes";
export const langs = ["zh", "en"];
export function labels(en: boolean) {
  return en
    ? ["Home", "Research", "Projects", "Blog", "Notes", "About"]
    : ["首页", "科研成果", "项目展示", "技术博客", "学习笔记", "关于我"];
}
export type Meta = {
  title: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
  approved?: boolean;
  series?: string;
  order?: number;
  localOnly?: boolean;
  github?: string;
  demo?: string;
  resources?: string;
  stack?: string[];
};
const modules = import.meta.glob<MarkdownInstance<Meta>>("./writing/*/*/*.md", {
  eager: true,
});
export const entries = Object.entries(modules)
  .flatMap(([path, mod]) => {
    const [lang, section, file] = path.slice(10, -3).split("/");
    const m = mod.frontmatter;
    if (
      m.localOnly
        ? !(import.meta.env.DEV || import.meta.env.SHOW_LOCAL_NOTES)
        : m.approved !== true
    )
      return [];
    if (
      !langs.includes(lang) ||
      !sections.slice(1, 5).includes(section) ||
      !/^[a-z0-9-]+$/.test(file) ||
      !m.title ||
      !m.summary ||
      !m.category ||
      !Array.isArray(m.tags) ||
      !/^\d{4}-\d\d-\d\d$/.test(m.date)
    )
      throw Error(path);
    for (const link of [m.demo, m.github, m.resources])
      if (link && !link.startsWith("https://")) throw Error(path);
    return [{ ...m, lang, section, slug: section + "/" + file, mod }];
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
export function route(lang: string, slug = "") {
  return base + (lang === "en" ? "en/" : "") + (slug ? slug + "/" : "");
}
export function profile(en: boolean) {
  return en
    ? {
        intro:
          "Cybersecurity master’s student, expecting to graduate in 2029. I study AI agents, agent security and security engineering.",
        fields: [
          "Education",
          "Research interests",
          "Competitions",
          "Internships",
          "Skills",
          "Contact",
        ],
        values: [
          "Master’s in cybersecurity · Expected 2029",
          "AI agents, agent security and security engineering",
          "",
          "",
          "",
          "",
        ],
      }
    : {
        intro:
          "网络安全方向硕士研究生，预计 2029 年毕业。这里记录我在 AI Agent、智能体安全与安全研发方面的学习与实践。",
        fields: [
          "教育经历",
          "研究方向",
          "竞赛经历",
          "实习经历",
          "技能",
          "联系方式",
        ],
        values: [
          "网络安全方向 · 硕士研究生 · 预计 2029 年毕业",
          "AI Agent、智能体安全与安全研发",
          "",
          "",
          "",
          "",
        ],
      };
}

export const handle = "Keeryzz";
export const github = "https://github.com/" + handle;

export const feedLimit = 8;
