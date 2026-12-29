import { readFile, writeFile, mkdir, lstat } from "node:fs/promises";
import { basename } from "node:path";
const [source, slug, ...extra] = process.argv.slice(2);
if (
  !source?.endsWith(".md") ||
  !slug?.match(/^[a-z0-9][a-z0-9-]*$/) ||
  extra.length ||
  !(await lstat(source)).isFile()
) {
  throw Error('npm run import -- "/path/to/one.md" my-note');
}
const raw = (await readFile(source, "utf8"))
  .replace(/^\uFEFF/, "")
  .replaceAll("\r\n", "\n");
let body = raw.replace(/^---\n[\s\S]*?\n---(?:\n|$)/, "");
if (raw.startsWith("---\n") && body === raw)
  throw Error("请先检查原文的 YAML 分隔符");
const review = new Set();
let fence = "";
body = body
  .split("\n")
  .map((line) => {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (mark) {
      if (!fence) fence = mark;
      else if (mark.startsWith(fence)) fence = "";
      return line;
    }
    if (fence) return line;
    return line.replace(/(!?)\[\[([^\]]+)\]\]/g, (_, embed, ref) => {
      const [name, alias] = ref.split("|");
      const label = alias || name;
      if (embed && /^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp|gif)$/i.test(name)) {
        review.add("手动审核图片 " + name);
        return (
          "![" +
          (/^[0-9]+$/.test(label) ? name : label) +
          "](../../../assets/notes/" +
          slug +
          "/" +
          name +
          ")"
        );
      }
      if (!embed && /^[a-z0-9-]+$/.test(name)) {
        review.add("确认已发布同语言笔记 " + name);
        return "[" + label + "](../" + name + "/)";
      }
      review.add("手动处理引用 " + name);
      return label;
    });
  })
  .join("\n");
const date = new Date().toISOString().slice(0, 10);
const draft = [
  "---",
  "title: " + JSON.stringify(basename(source, ".md")),
  'date: "' + date + '"',
  'summary: "待填写"',
  "category: 学习笔记",
  "tags: []",
  "approved: false",
  "---",
  "",
  body,
].join("\n");
await mkdir("inbox", { recursive: true });
await writeFile("inbox/" + slug + ".md", draft, { flag: "wx", mode: 0o600 });
console.log(
  "仅生成本地草稿 inbox/" +
    slug +
    ".md，未复制附件。请检查正文、注释、链接和隐私。",
  ...review,
);
