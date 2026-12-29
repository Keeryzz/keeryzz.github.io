const get = (id: string) => document.getElementById(id)!;
const theme = document.documentElement;
get("theme").onclick = () => {
  theme.dataset.theme = theme.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.theme = theme.dataset.theme;
  } catch {}
};
get("menu").onclick = () =>
  get("menu").setAttribute(
    "aria-expanded",
    String(get("nav").classList.toggle("open")),
  );
const dialog = document.querySelector<HTMLDialogElement>("dialog[data-src]")!;
const guide = get("guide") as HTMLDialogElement;
get("show-guide").onclick = () => guide.showModal();
const input = dialog.querySelector("input")!;
const results = get("results");
const en = dialog.dataset.lang === "en";
type Result = {
  title: string;
  url: string;
  text: string;
  lang: string;
  category?: string;
};
let data: Result[] = [];
let selected = -1;
function highlight(i: number) {
  const links = results.querySelectorAll("a");
  if (!links.length) return;
  selected = (i + links.length) % links.length;
  links.forEach((link, j) => {
    link.classList.toggle("chosen", j === selected);
    link.setAttribute("aria-selected", String(j === selected));
  });
  const target = links[selected];
  input.setAttribute("aria-activedescendant", target.id);
  target.scrollIntoView({ block: "nearest" });
}
function search() {
  const q = input.value.trim().toLowerCase();
  const words = q.split(/\s+/);
  results.replaceChildren();
  selected = -1;
  input.removeAttribute("aria-activedescendant");
  const hits = data
    .filter((row) => {
      if (!q) return !row.category;
      const all = (row.title + " " + row.text).toLowerCase();
      return words.every((word) => all.includes(word));
    })
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().includes(q)) -
        Number(a.title.toLowerCase().includes(q)),
    );
  for (const [n, row] of hits.entries()) {
    const a = document.createElement("a");
    a.id = "hit-" + n;
    a.setAttribute("role", "option");
    a.href = row.url;
    a.textContent = row.title;
    if (q && row.category) {
      const snippet = document.createElement("small");
      const pos = Math.max(0, row.text.toLowerCase().indexOf(words[0]));
      snippet.textContent =
        row.category + " · " + row.text.slice(Math.max(0, pos - 12), pos + 50);
      a.append(snippet);
    }
    results.append(a);
  }
  results.scrollTop = 0;
  if (!hits.length)
    results.textContent = en
      ? "No matches. Try fewer keywords."
      : "没有匹配内容，试试减少关键词。";
}
input.oninput = search;
input.onkeydown = (e) => {
  if (e.isComposing) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    highlight(
      e.key === "ArrowDown" ? selected + 1 : selected < 0 ? -1 : selected - 1,
    );
  }
  if (e.key === "Enter") {
    e.preventDefault();
    results.querySelectorAll("a")[Math.max(0, selected)]?.click();
  }
};
get("search").onclick = async () => {
  dialog.showModal();
  input.focus();
  input.select();
  try {
    if (!data.length) {
      results.textContent = en ? "Loading…" : "正在加载…";
      data = (await (await fetch(dialog.dataset.src!)).json()).filter(
        (r: Result) => r.lang === dialog.dataset.lang,
      );
    }
    search();
  } catch {
    results.textContent = en ? "Search unavailable" : "搜索加载失败";
  }
};
dialog.querySelector("button")!.onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (
    e.clientX < box.left ||
    e.clientX > box.right ||
    e.clientY < box.top ||
    e.clientY > box.bottom
  )
    dialog.close();
};
function closeMenu() {
  get("nav").classList.remove("open");
  get("menu").setAttribute("aria-expanded", "false");
}
document.addEventListener("keydown", (e) => {
  if (
    (e.key === "/" || e.key === "?") &&
    !guide.open &&
    !dialog.open &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !(e.target as Element).closest("input,select,textarea,[contenteditable]")
  ) {
    e.preventDefault();
    get(e.key === "?" ? "show-guide" : "search").click();
  }
  if (e.key === "Escape") closeMenu();
});
document.addEventListener("click", (e) => {
  if (!(e.target as Element).closest("#menu,nav")) closeMenu();
});

for (const table of document.querySelectorAll(".prose table")) {
  const wrapper = document.createElement("div");
  wrapper.className = "table-scroll";
  wrapper.tabIndex = 0;
  table.before(wrapper);
  wrapper.append(table);
}
if (document.querySelector(".katex")) import("katex/dist/katex.min.css");
async function diagrams() {
  const blocks = document.querySelectorAll<HTMLElement>(
    'pre[data-language="mermaid"],pre.language-mermaid',
  );
  if (!blocks.length) return;
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "neutral",
  });
  for (const block of blocks) {
    const div = document.createElement("div");
    div.className = "mermaid";
    div.textContent = block.textContent;
    block.replaceWith(div);
    await mermaid.run({ nodes: [div] });
  }
}
void diagrams();
