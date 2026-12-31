# 日常维护

## 第一次自己修改网站

在 Windows Terminal 打开 Ubuntu（WSL）。使用现有项目，不必重新解压。下面三条命令依次进入项目、打开 VS Code、启动开发预览。

```bash
cd ~/agent-folio
code .
npm run dev -- --port 4322
```

在浏览器打开 http://localhost:4322/ 或终端实际显示的地址。编辑文件并按 Ctrl+S，开发预览会自动更新。4321 上的静态预览要重新构建后才更新。终端按 Ctrl+C 停止当前服务。若 code 命令没有打开项目，可以在 WSL 运行 explorer.exe . 后从资源管理器打开文件夹。

| 想修改的内容 | 文件与操作 |
| --- | --- |
| 主色、背景、字体、间距 | src/style.css 的 :root 管理浅色，--accent 是主色 #2058cb，--bg 是纯白 #ffffff。深色在 [data-theme="dark"] 中独立设置 |
| 左上角标志与标签页图标 | public/logo.svg 中的 stroke 和 fill |
| 站名、昵称和 GitHub | src/data.ts 中的 brand、handle 和 github。handle 同时决定昵称和 GitHub 地址，只改显示名时请分开设置 |
| 首页文字和按钮 | src/components/Hero.astro 中分别修改中文与英文文案 |
| 关于我和导航 | src/data.ts 的 profile 与 labels。按 fields 顺序填写 values，空字符串会隐藏该项 |
| 项目、笔记与文章 | src/writing/zh/ 或 src/writing/en/ 下的 Markdown 文件。详情见下文 |
| 栏目排列与文章布局 | src/pages/[...path].astro 中的页面结构，项目卡片在 src/components/Card.astro |

建议先试改 Hero.astro 中的介绍，保存后核对中文首页，再切换英文检查。改完后在项目根目录运行以下命令。

```bash
npm run check
npm run build
```

若静态预览仍在运行，刷新 http://localhost:4321/ 即可。若服务已停止，运行 npm run preview。上述操作都只在本地生效。首次公开前请先逐项检查隐私、示例和附件，部署步骤见 DEPLOYMENT.md。


## 新建文章

在 src/writing/zh/blog/ 下新建小写英文短名 Markdown，例如 agent-memory.md。文件名决定网址，改标题不会改变地址。使用以下模板，日期请替换。

```markdown
---
title: "标题"
date: "2026-12-27"
summary: "一句话说明主题"
category: "AI Agent"
tags: ["Memory", "AI Agent"]
approved: false
---

## 问题

在这里写正文。

## 讨论

用二级标题生成目录。
```

只有布尔值 approved 为 true 的条目才有详情页、索引与列表。未审核材料请保存在项目外或 inbox 内。即使 approved 为 false，已提交的源文件仍可能被他人看到，构建工具也可能处理引用的附件。不要把私人内容放进源目录。可信的本地示例可以设为 true 预览，正式公开需另行授权。

- blog 适合技术文章，notes 适合学习笔记，research 用于论文、研究课题、实验报告、资料，projects 用于项目。科研分类写在 category，资料链接使用 resources 字段。
- 同名文件放在 src/writing/en/ 对应子目录中，翻译标题、正文和分类。缺少翻译时语言按钮回到目标语言栏目。避免仅通过改动目录名扩展路由。
- 项目可补充 stack: ["TypeScript", "Astro"] 等真实信息，以及 github、demo、resources 三个可选 HTTPS 地址。空字段不显示。架构图写在正文。首页取最新两项，按日期倒序、同日按路径排序。近期动态每栏默认最多显示 8 条，修改 src/data.ts 的 feedLimit 可统一调整。最新仍省略系列分章，收藏超过上限可展开。
- 在 src/data.ts 的 profile 中同步更新两种语言的 fields 和 values。留空的值不会渲染。请先核实经历，取得本人对联系方式的授权。
- 分类、标签和归档年份可组合筛选。搜索匹配当前语言的标题、分类、标签、摘要和 Markdown 正文。原始正文包含注释，不能借助 HTML 注释隐藏信息。

## 从 Obsidian 选一篇导入

不连接知识库。仅在 WSL 项目根目录手动执行，下面的路径需要换成所选文件。

```bash
npm run import -- "/mnt/d/Vault/一篇笔记.md" my-note
```

1. 脚本只读这个普通 Markdown 文件，不扫描目录、不改原文、不读取链接目标、不复制附件。生成 inbox/my-note.md，拒绝覆盖同名文件。日期默认取导入日 UTC，可修改。
2. 原 YAML 不继承。检查标题、日期、正文、注释、绝对路径、本地身份信息、远程图片、HTML 和未公开研究。不要直接运行未经检查的第三方 Markdown。
3. 常见 [[my-note|文字]] 转为同语言相邻笔记链接。核实目标确实存在。中文文件名、标题锚点和块引用等需要根据提示手工替换。围栏代码保持原样。Obsidian 的插件查询、Canvas 和嵌入笔记不会执行。
4. ![[figure.png]] 生成图片引用。仅把确认可以使用的图片放入 src/assets/notes/my-note/figure.png。文件名使用简单英文、数字、下划线或短横线。检查图片元数据与画面，填写替代文字。普通 Markdown 图片也可使用同样的相对路径。
5. 审阅后将整理好的副本放入 src/writing/zh/notes/my-note.md，填完摘要、分类与标签，确认允许加入本地预览后设 approved 为 true。构建后检查详情页、图片、目录与搜索。绝不要将整个库复制到 public。

## 排版示例

行内公式用 $x^2$，块公式用单独成行的双美元符号包围。代码围栏标注语言，例如 ts。流程图按下面写。

```mermaid
flowchart LR
  Read --> Review --> Confirm
```

## 日常检查

每次推送前检查 git status 和 git diff --cached，运行 npm run check 与 npm run build。检查 dist/search.json、dist/sitemap.xml、所有附件以及手机布局。每次升级依赖都保留锁文件，优先在独立分支验证构建、搜索、公式和图表。
## 个人主页入口

src/data.ts 中的 handle 控制首页昵称和 GitHub 个人主页地址。首屏由 Hero.astro 渲染，项目卡片使用 Card.astro。首屏光晕与点阵在 Hero.astro 中调整。全站浅色与深色变量在 src/style.css 顶部，分段按钮和续读条在 src/interaction.css。


## Code Agent 公开稿与本地原稿

公开学习地图位于 `/notes/code-agent-map/`。公开稿保存在 `src/writing/zh/notes/code-agent-*.md`，与本地同步任务独立维护。发布前逐篇审查正文、内链和附件。2026-12-31 依据 Code Agent 提交 `9a5e099` 的功能文档更新中英文项目页与中文系列。后续增补时保留既有网址和 order，检查学习地图、项目页篇数与实际阅读进度是否一致。

完整原稿位于 `/notes/ca-map/`，可用开发模式或 `npm run build:local` 和 `npm run preview:local` 阅读。常规构建排除 `localOnly: true` 的原稿。原稿文件 `ca-*.md` 由 Git 忽略，原稿同步步骤见本地 `inbox/sync-guide.md`。

## 导航与阅读体验

- 页脚「使用指南」或英文半角问号键打开简明导航。按 / 打开搜索，以空格分隔多个词，↑ ↓ 选择，Enter 打开，Esc 退出。索引在首次打开搜索时加载。
- 首页近期动态切换最新、博客、笔记与收藏。未读完的文章可从上次停留的二级标题继续。文章顶部可收藏，标题下和文末都能切换已读状态。筛选条件写入列表网址，刷新后仍保留。
- Code Agent 的 23 篇功能笔记单独统计手动已读数。未读篇目中优先推荐上次打开的一篇，否则推荐顺序最靠前的未读章节。学习地图、旧版模块、复盘不纳入进度。进度组件根据 series 和 category 区分笔记。
- 收藏与阅读位置用 localStorage 存在当前网站、当前浏览器和当前语言下。localhost 的不同端口不共享。不会上传，清除网站数据会丢失记录。读过的笔记内容不会写入本地存储。若禁用站点存储，阅读仍可用，保存功能会提示限制。
- 鼠标悬停、弹窗与列表切换使用轻动画。开启系统的减少动态效果选项后会禁用这些过渡和顺滑滚动。打印文章时自动隐藏导航与工具。

### 维护入口

- src/components/Guide.astro 管理使用指南。src/components/StudyGuide.astro 管理学习路径，src/components/ReadingTools.astro 管理文章工具。
- src/reading.ts 管理已读、收藏、筛选、章节定位和复制按钮。src/client.ts 管理搜索、手机菜单、图表与主题。
- src/interaction.css 维护交互样式、动效及打印样式。动画均位于 prefers-reduced-motion: no-preference 规则下。
- 详情页的延伸阅读按同类别和相同标签推荐。公开稿和本地原稿使用各自的导航和阅读进度。
