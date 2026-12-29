const node = (id: string) => document.getElementById(id)!;
const en = document.documentElement.lang === "en";
const t = (zh: string, english: string) => (en ? english : zh);
const root = document.body.dataset.root!;
const key = "agent-notes:reading:v1:" + root;
const page = location.pathname.replace(/\/?$/, "/");
type Reading = {
  saved?: boolean;
  read?: boolean;
  heading?: string;
  at?: number;
};
type Shelf = Record<string, Reading>;
function load(): Shelf {
  try {
    const obj = JSON.parse(localStorage.getItem(key) || "{}");
    return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : {};
  } catch {
    return {};
  }
}
let shelf = load();
let timer = 0;
function notify(text: string) {
  const box = node("notice");
  box.hidden = false;
  box.textContent = text;
  clearTimeout(timer);
  timer = window.setTimeout(() => (box.hidden = true), 2200);
}
function update(delta: Reading) {
  const state = load();
  state[page] = { ...shelf[page], ...state[page], ...delta };
  shelf = state;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
const rows = [...document.querySelectorAll<HTMLAnchorElement>("a.row")];
const tabs = [
  ...document.querySelectorAll<HTMLButtonElement>("#feed-controls button"),
];
const feedLimit = Number(node("feed-controls")?.dataset.limit);
const expand = node("expand-saved");
let expanded = false;
let view = "recent";
if (expand) expand.onclick = () => {
  expanded = !expanded;
  recent();
};
function recent() {
  if (!tabs.length) return;
  const link = node("resume") as HTMLAnchorElement;
  const more = node("feed-more") as HTMLAnchorElement;
  const last = rows
    .filter((r) => shelf[r.pathname]?.at && !shelf[r.pathname].read)
    .sort((a, b) => shelf[b.pathname].at! - shelf[a.pathname].at!)[0];
  link.hidden = !last || view !== "recent";
  if (last) {
    link.href = last.pathname + (shelf[last.pathname].heading || "");
    link.querySelector("strong")!.textContent =
      last.querySelector("strong")!.textContent;
  }
  for (const btn of tabs)
    btn.setAttribute("aria-pressed", String(btn.dataset.view === view));
  let matches = 0;
  for (const row of rows) {
    const match =
      view === "recent"
        ? row.dataset.chapter !== "true"
        : view === "saved"
          ? shelf[row.pathname]?.saved
          : row.dataset.section === view;
    if (match) matches++;
    row.hidden = !match || (!expanded && matches > feedLimit);
  }
  expand.hidden = view !== "saved" || matches <= feedLimit;
  expand.setAttribute("aria-expanded", String(expanded));
  expand.textContent = expanded
    ? t("收起收藏", "Show fewer")
    : t("查看全部收藏", "Show all saved");
  node("feed-empty").hidden = matches > 0;
  node("feed-empty").textContent =
    view === "saved"
      ? t(
          "还没有收藏。打开文章或笔记，点击标题下的「收藏」，就能在这里找到它。",
          "Open a post or note and select Save to find it here.",
        )
      : t("暂无内容。", "No entries yet.");
  more.hidden = view === "saved" || view === "notes";
  node("feed-notes").hidden = view === "saved" || view === "blog";
}
tabs.forEach(
  (btn) =>
    (btn.onclick = () => {
      expanded = false;
      view = btn.dataset.view!;
      recent();
    }),
);
const selectors = [
  ...document.querySelectorAll<HTMLSelectElement>("#library select"),
];
const fields = ["category", "tag", "year"];
let onlySaved = false;
function filter() {
  if (!selectors.length) return;
  const [category, tag, year] = selectors.map((s) => s.value);
  let count = 0;
  for (const row of rows) {
    const d = row.dataset;
    row.hidden = !!(
      (onlySaved && !shelf[row.pathname]?.saved) ||
      (category && category !== d.category) ||
      (year && year !== d.year) ||
      (tag && !JSON.parse(d.tags!).includes(tag))
    );
    if (!row.hidden) count++;
  }
  node("empty").hidden = !!count;
  node("matches").textContent = t("共 " + count + " 篇", count + " results");
  node("only-saved").setAttribute("aria-pressed", String(onlySaved));
  (node("reset") as HTMLButtonElement).disabled =
    !onlySaved && !selectors.some((s) => s.value);
}
function change() {
  filter();
  const url = new URL(location.href);
  selectors.forEach((s, i) =>
    s.value
      ? url.searchParams.set(fields[i], s.value)
      : url.searchParams.delete(fields[i]),
  );
  if (onlySaved) url.searchParams.set("saved", "1");
  else url.searchParams.delete("saved");
  history.replaceState(null, "", url);
}
if (selectors.length) {
  const params = new URLSearchParams(location.search);
  fields.forEach((field, i) => {
    const s = selectors[i];
    s.value = params.get(field) || "";
    if (!s.value) s.selectedIndex = 0;
    s.onchange = change;
  });
  onlySaved = params.has("saved");
  node("only-saved").onclick = () => {
    onlySaved = !onlySaved;
    change();
  };
  node("reset").onclick = () => {
    onlySaved = false;
    selectors.forEach((s) => (s.selectedIndex = 0));
    change();
  };
}
function guide() {
  const box = document.querySelector<HTMLElement>(".study");
  if (!box) return;
  const list: [string, string][] = JSON.parse(box.dataset.chapters!);
  const remaining = list.filter(([url]) => !shelf[url]?.read);
  const visited = remaining
    .filter(([url]) => shelf[url]?.at)
    .sort(([a], [b]) => shelf[b].at! - shelf[a].at!);
  const done = list.length - remaining.length;
  const [url, title] = visited[0] || remaining[0] || list[0];
  const a = box.querySelector<HTMLAnchorElement>(".study-next")!;
  a.href = url + (visited.length ? shelf[url].heading || "" : "");
  a.querySelector("small")!.textContent = visited.length
    ? "继续阅读"
    : !remaining.length
      ? "已全部读完 · 再读一遍"
      : done
        ? "下一篇未读笔记"
        : "从第一篇开始";
  a.querySelector("strong")!.textContent = title;
  box.querySelector("progress")!.value = done;
  box.querySelector(".track small")!.textContent =
    "已读 " + done + " / " + list.length;
}
function render() {
  for (const row of rows) {
    const item = shelf[row.pathname];
    row.classList.toggle("is-read", !!item?.read);
    row.classList.toggle("is-saved", !!item?.saved);
  }
  if (node("save")) {
    const current = shelf[page];
    node("save").setAttribute("aria-pressed", String(!!current?.saved));
    node("save").querySelector("span")!.textContent = current?.saved
      ? t("已收藏", "Saved")
      : t("收藏", "Save");
    for (const id of ["read", "finish"]) {
      node(id).setAttribute("aria-pressed", String(!!current?.read));
      node(id).querySelector("span")!.textContent = current?.read
        ? t("已读", "Read")
        : t("标为已读", "Mark read");
    }
  }
  guide();
  recent();
  filter();
}
if (node("save")) {
  for (const [id, k] of [
    ["save", "saved"],
    ["read", "read"],
    ["finish", "read"],
  ] as const) {
    node(id).onclick = () => {
      const on = !shelf[page]?.[k];
      const ok = update({ [k]: on });
      render();
      notify(
        !ok
          ? t("浏览器存储不可用，无法长期保存", "Browser storage unavailable")
          : k === "saved"
            ? on
              ? t("已加入首页收藏 · 仅此浏览器", "Saved in this browser")
              : t("已取消收藏", "Removed from saved")
            : on
              ? t("已标为已读", "Marked as read")
              : t("已标为未读", "Marked as unread"),
      );
    };
  }
}
render();
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    shelf = load();
    render();
  }
});
window.addEventListener("storage", (e) => {
  if (e.key === key) {
    shelf = load();
    render();
  }
});
const article = document.querySelector("article");
if (article) {
  const toc = [...document.querySelectorAll<HTMLAnchorElement>("#toc a")];
  const headings = toc.map((a) => node(decodeURIComponent(a.hash.slice(1))));
  const toggle = document.querySelector<HTMLButtonElement>(".toc-toggle");
  function closeToc() {
    toggle?.setAttribute("aria-expanded", "false");
  }
  if (toggle) {
    toggle.onclick = () =>
      toggle.setAttribute(
        "aria-expanded",
        String(toggle.getAttribute("aria-expanded") !== "true"),
      );
    toc.forEach((a) => (a.onclick = closeToc));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeToc();
    });
    document.addEventListener("click", (e) => {
      if (!(e.target as Element).closest("aside")) closeToc();
    });
  }
  let active = -2,
    scheduled = false;
  const log = article.dataset.log === "true";
  const back = node("back-top");
  const line = node("reading-line");
  function tick() {
    scheduled = false;
    const bottom =
      document.querySelector(".prose")!.getBoundingClientRect().bottom +
      window.scrollY;
    const extent = Math.max(0, bottom - innerHeight);
    line.style.transform =
      "scaleX(" +
      (extent ? Math.min(1, Math.max(0, scrollY / extent)) : 0) +
      ")";
    back.hidden = scrollY < 450;
    let i = -1;
    headings.forEach((h, j) => {
      if (
        h &&
        h.getBoundingClientRect().top <= Math.max(innerWidth <= 970 ? 154 : 118, innerHeight * 0.23)
      )
        i = j;
    });
    if (
      scrollY > 0 &&
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    )
      i = toc.length - 1;
    if (active === i) return;
    active = i;
    toc.forEach((a, j) => {
      if (j === i) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    if (toggle)
      toggle.querySelector("span")!.textContent = toc[i]?.textContent || "";
    if (i >= 0 && innerWidth > 970) {
      const aside = toc[i].closest("aside")!;
      if (
        toc[i].offsetTop < aside.scrollTop ||
        toc[i].offsetTop + toc[i].offsetHeight >
          aside.scrollTop + aside.clientHeight
      )
        aside.scrollTop = toc[i].offsetTop - 36;
    }
    if (log) update({ heading: toc[i]?.hash || "", at: Date.now() });
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(tick);
    }
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  new ResizeObserver(schedule).observe(article);
  tick();
  for (const pre of article.querySelectorAll<HTMLPreElement>("pre")) {
    if (pre.matches('[data-language="mermaid"],.language-mermaid')) continue;
    const wrapper = document.createElement("div");
    wrapper.className = "code-wrap";
    const copy = document.createElement("button");
    copy.textContent = t("复制", "Copy");
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(
          pre.querySelector("code")?.textContent || pre.textContent || "",
        );
        copy.textContent = t("已复制", "Copied");
        setTimeout(() => (copy.textContent = t("复制", "Copy")), 1400);
      } catch {
        notify(
          t(
            "无法访问剪贴板，请手动复制",
            "Clipboard unavailable. Select code manually.",
          ),
        );
      }
    };
    pre.before(wrapper);
    wrapper.append(pre, copy);
  }
}
export {};
