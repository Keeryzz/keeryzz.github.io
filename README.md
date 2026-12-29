# Agent Notes

个人科研主页与技术博客。Astro 5 + TypeScript，构建结果为静态文件，不需要数据库。中文位于根目录，英文位于 /en/。本站没有统计、外部字体或第三方搜索服务。

## 在 WSL 中开始

原始项目位于 ~/agent-folio。建议使用 Node.js 24 和 npm。首次安装或锁文件变化时运行 npm ci。当前 WSL 的 Node 20.20.2 已通过本地检查，但有间接依赖要求更高版本。请优先使用与 Actions 一致的 Node 24。

```bash
cd ~/agent-folio
npm ci
npm run dev
```

查看终端显示的本机地址。开发服务器会热更新。若 4321 端口已被静态预览占用，使用 npm run dev -- --port 4322。不要将开发服务器暴露到公网。只向自己展示时可运行以下命令。

```bash
npm run check
npm run build
npm run preview
```

预览从 dist 读取，修改后需要重新构建。Ctrl+C 停止前台服务。若预览随会话结束，重新执行 npm run preview。

## 内容与入口

- [维护说明](MAINTENANCE.md) 包含写作、双语、项目、公式和 Obsidian。
- [部署说明](DEPLOYMENT.md) 包含首次审核、GitHub Pages、子路径和回滚。
- [协作规则](AGENTS.md) 约束后续自动化修改。
- src/data.ts 管理站名、导航、个人介绍和内容筛选。src/writing 存放中英文 Markdown。
- src/pages/[...path].astro 生成页面，src/components 存放独立组件，src/style.css 管理主题与响应式样式，src/client.ts 处理交互。
- src/pages/search.json.ts 与 sitemap.xml.ts 从同一份条目表生成静态文件。搜索按 / 打开，首次加载索引。Mermaid 仅在图表文章中动态加载。

## 预览内容声明

Agent Notes 为暂用名称。项目架构均为概念示例。两篇博客及一篇笔记的中英文内容仅供预览，日期为制作日期。未提供可核实的项目仓库、技术栈、论文或个人联系方式。上线前逐条替换、删除或确认。approved 表示进入本地站点构建，不代表已授权公开。当前未发布。