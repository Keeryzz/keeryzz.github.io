# 首次上线与后续更新

**本人查看并明确确认之前，请勿创建公开仓库、推送、打开 Pages 或启用部署。** 本地预览是当前交付终点。

## 首次审核

- 使用 npm run check、npm run build、npm run preview 检查中英文页面，核实个人介绍、研究内容、联系方式及项目描述。删除未确认的示例和附件。分别确认哪些个人信息、研究内容和联系方式可以出现。
- 审查源码、历史记录、public、dist 和搜索索引。public 中的文件会直接发布。inbox、环境文件、构建结果、日志、node_modules 不应提交。公开仓库中的源码和历史也属于公开信息。
- 取得站点所有者对首发版本和目标仓库的明确确认，记录对应提交。GitHub Pages 站点可能对公众可见。

## 授权后配置

1. 选择全新仓库。用户站仓库通常命名为 用户名.github.io，项目站使用普通仓库名。解压交付包时保留 .github 和 .gitignore。在项目根目录初始化 main 并只暂存审核过的文件。
2. 在确认远端为空并获准推送后，将 main 推送到目标仓库。初次推送时保留 PAGES_APPROVED 未设置，工作流会跳过发布。
3. 仓库 Settings → Pages → Build and deployment 选择 GitHub Actions。建议在 Environments → github-pages 配置可用的审核规则。
4. 仅在确认版本与当前 main 一致时，在 Settings → Secrets and variables → Actions → Variables 新建仓库变量 PAGES_APPROVED，值为小写 true。进入 Actions，选择 Publish reviewed site，在 main 手动运行。之后 main 推送会自动发布。若需每次复核，请启用环境审核，或在发布后移除变量。
5. 流程使用 Node 24、npm ci、类型检查和静态构建。configure-pages 提供站点源与仓库前缀，上传范围只含 dist。检查 Actions 输出的地址、搜索、英文页、图片、主题、直接刷新及 sitemap.xml。此工作流未在真实仓库执行。

## 本地模拟项目站

```bash
BASE_PATH=/lab SITE_URL=https://example.org npm run build -- --outDir ./test-build
```

检查 test-build/index.html 的资源链接、test-build/search.json 的 url 和 test-build/sitemap.xml 是否含 /lab/。正常本地预览重新运行 npm run build。

## 停止与回滚

移除 PAGES_APPROVED 只能阻止后续工作流，不能撤下已发布版本。撤站用 Pages 设置中的取消发布。常规回滚通过 git revert 还原有问题的提交，复核后重新发布。若误传敏感信息，立即停止部署、撤站、限制仓库访问并按泄露情况处理历史和缓存，轮换暴露的凭据。