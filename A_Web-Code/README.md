# RUC CourseMaterials Web

课程资料仓库的公开浏览入口与开发工程。学习资料继续保存在仓库根目录；本目录只保存网页代码、索引和开发文档。

## 设计原则

- 网页首期只展示分类导航和经过审核的目录，不自动扫描或复制根目录文件。
- 资料包含第三方课件、教材、试题等；公开具体材料前逐项确认版权授权与个人信息。Pages 是公开站点。
- 使用 Vite + TypeScript 静态构建，由 GitHub Actions 发布到 Pages，无后端和密钥。
- 使用相对资源路径，支持 `/<仓库名>/` 项目站点。

## 开发

需要 Node.js 20+：`npm ci`、`npm run dev`、`npm run build`。

目录和发布细节见 [架构说明](docs/ARCHITECTURE.md)、[开发指南](docs/DEVELOPMENT.md)、[Pages 发布说明](docs/DEPLOYMENT.md)。首次发布在仓库 Settings → Pages 选择 GitHub Actions。
