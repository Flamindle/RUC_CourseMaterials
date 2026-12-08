# GitHub Pages 发布

1. 将项目推送至 `Flamindle/RUC_CourseMaterials` 的 `main` 分支。部署工作流必须位于仓库根目录 `.github/workflows/deploy.yml`（GitHub 不会读取 `A_Web-Code/.github/workflows/`）；构建命令在 `A_Web-Code/` 执行，发布 `A_Web-Code/dist/`。
2. GitHub 仓库 Settings → Pages → Build and deployment，将 Source 设为 GitHub Actions。
3. Actions 中 `Deploy GitHub Pages` 成功后访问 `https://flamindle.github.io/RUC_CourseMaterials/`。

后续 `A_Web-Code/**` 变更推送到 main 时自动构建发布，也可手动运行工作流。Vite 使用相对资源路径，因此适配项目站点子路径。GitHub 仓库代码页地址与 Pages 站点地址不同；发布后访问 `https://flamindle.github.io/RUC_CourseMaterials/`。失败时先查看 Actions 日志；资源 404 时检查相对路径和浏览器控制台。
