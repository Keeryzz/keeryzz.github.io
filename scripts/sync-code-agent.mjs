import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { format } from "prettier";
const [root, review] = process.argv.slice(2);
if (!root || !review) throw Error("请指定 docs 目录和复盘 Markdown 文件");
const chapters =
  "agent-loop tools project tasks repair history web usage skills compaction evaluation workspace projects interaction desktop codex".split(
    " ",
  );
const topics =
  "Agent循环 工具授权 代码检索 任务规划 自动修复 会话管理 Web 用量分析 技能 上下文 评测 工作区 多项目 交互 桌面端 Codex".split(
    " ",
  );
const modules =
  "agent cli config llm project_analyzer code_search codebase_context project_instructions tool_registry tools planner task_manager task_storage conversation_storage web_app web_schemas web_service web_frontend web_frontend_css web_frontend_js".split(
    " ",
  );
const sources = [
  "README.md",
  ...chapters.map(
    (name, i) =>
      "features/" + String(i + 1).padStart(2, "0") + "-" + name + ".md",
  ),
  ...modules.map((name) => name + ".md"),
  "review.md",
];
const slug = (i) =>
  "ca-" +
  (i === 0
    ? "map"
    : i === 37
      ? "review"
      : i > 16
        ? "module-" + modules[i - 17].replaceAll("_", "-")
        : path.basename(sources[i], ".md"));
const hash = (s) => createHash("sha256").update(s).digest("hex");
const stateFile = "inbox/code-agent-state.json";
const previous = fs.existsSync(stateFile)
  ? JSON.parse(fs.readFileSync(stateFile, "utf8"))
  : {};
const output = new Map();
for (const [i, src] of sources.entries()) {
  const file = i === 37 ? review : path.join(root, src);
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.size > 200000) throw Error(src);
  const raw = fs
    .readFileSync(file, "utf8")
    .replace(/^\uFEFF/, "")
    .replaceAll("\r\n", "\n")
    .trim();
  if (
    !raw.startsWith("# ") ||
    /^(?:<script|<iframe)|sk-[\w-]{18,}|ghp_\w{20,}|\/home\/[^/ ]+\/|-----BEGIN .*PRIVATE KEY/im.test(
      raw,
    )
  )
    throw Error("需要人工审阅 " + src);
  const title = raw.split("\n")[0].slice(2).trim();
  const archive = i > 16;
  const tag =
    i === 0
      ? "学习地图"
      : i === 37
        ? "v0.2.0"
        : archive
          ? modules[i - 17].replaceAll("_", " ")
          : topics[i - 1];
  const category =
    i === 0
      ? "学习地图"
      : i === 37
        ? "版本复盘"
        : archive
          ? "旧版模块"
          : "功能笔记";
  const md = raw.slice(raw.indexOf("\n")).trim();
  const headings = [...md.matchAll(/^## (.+)$/gm)]
    .slice(0, 3)
    .map((m) => m[1].replace(/^\d+[.、] */, "").replaceAll("`", ""));
  const summary =
    i === 0
      ? "从一次修复请求出发，按问题查找 16 篇功能笔记，或回看旧版实现与版本复盘。"
      : i === 37
        ? "v0.2.0 的架构、执行链路与自测记录。文中测试数据来自原始复盘。"
        : (archive ? "旧版实现 · " : "") + headings.join(" · ");
  const meta = {
    title,
    date: stat.mtime.toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" }),
    summary,
    category,
    tags: ["Code Agent", tag],
    series: "Code Agent",
    order: i,
    approved: false,
    localOnly: true,
  };
  const yaml = Object.entries(meta)
    .map(([key, value]) => key + ": " + JSON.stringify(value))
    .join("\n");
  const refs = new Set();
  let fence = false;
  let body = md
    .split("\n")
    .map((line) => {
      if (/^\s*```/.test(line)) {
        fence = !fence;
        return line;
      }
      if (fence) return line;
      if (line.startsWith("[学习地图]") && line.includes("下一篇")) return "";
      if (line.startsWith("[学习地图]"))
        line = line.replace(/^\[学习地图\]\(.*?\) · /, "**延伸阅读**　");
      line = line.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (full, label, href) => {
        if (/^https:\/\//.test(href)) return full;
        const dest = path.normalize(path.join(path.dirname(src), href));
        const n = sources.indexOf(dest);
        if (n >= 0) return "[" + label + "](../" + slug(n) + "/)";
        const rel = dest.replace(/^\.\.\//, "");
        refs.add(rel);
        return label;
      });
      if (
        /^\*\*(自测|本地验证|动手试|从这个问题开始|场景|验证方法|动手验证)\*\*/.test(
          line,
        )
      )
        line = "> " + line;
      return line;
    })
    .join("\n");
  if (fence) throw Error("未闭合代码块 " + src);
  if (!i)
    body += "\n\n## 版本复盘\n\n[Code Agent v0.2.0 学习复盘](../ca-review/)";
  if (refs.size)
    body +=
      "\n\n## 项目内参考路径\n\n" +
      [...refs].map((s) => "- `" + s + "`").join("\n");
  const doc =
    "---\n" +
    yaml +
    "\n---\n\n" +
    (await format(body, {
      parser: "markdown",
      proseWrap: "preserve",
      embeddedLanguageFormatting: "off",
    }));
  const dest = "src/writing/zh/notes/" + slug(i) + ".md";
  if (
    fs.existsSync(dest) &&
    hash(fs.readFileSync(dest)) !== previous[dest] &&
    fs.readFileSync(dest, "utf8") !== doc
  )
    throw Error("检测到手动修改，已停止同步 " + dest);
  output.set(dest, doc);
}
fs.mkdirSync("inbox", { recursive: true });
for (const [file, doc] of output) fs.writeFileSync(file, doc);
fs.writeFileSync(
  stateFile,
  JSON.stringify(
    Object.fromEntries([...output].map(([file, doc]) => [file, hash(doc)])),
    null,
    2,
  ),
);
console.log("已生成 " + output.size + " 份本地 Markdown。");
