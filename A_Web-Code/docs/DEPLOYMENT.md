# GitHub Pages 发布

1. 推送此目录至 `Flamindle/RUC_CourseMaterials` 的 `main` 分支。
2. GitHub 仓库 Settings → Pages → Build and deployment，将 Source 设为 GitHub Actions。
3. Actions 中 `Deploy GitHub Pages` 成功后访问 `https://flamindle.github.io/RUC_CourseMaterials/`。

后续 `A_Web-Code/**` 变更推送到 main 时自动构建发布，也可手动运行工作流。失败时先查看 Actions 日志；资源 404 时检查相对路径和浏览器控制台。
