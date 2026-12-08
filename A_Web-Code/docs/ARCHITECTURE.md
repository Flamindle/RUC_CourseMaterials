# 架构与数据边界

学习资料保留在仓库根目录（`01 学校安排/`、`02 专业科目/`、`03 计算机国考/`）；`A_Web-Code/` 管网页、数据索引、开发文档和部署流程。两者物理分区，避免网站工程迁移学习资料。

网页在构建时运行 `scripts/generate-file-catalog.mjs`，从 Git 已跟踪的三个资料目录生成 `public/catalog.json`。前端提供关键词搜索、分类筛选和可展开的文件夹树；文件按钮直接请求仓库文件下载地址，不进入代码浏览页。索引文件是构建产物，不复制课程资料，也不纳入 Git。Git 历史文件即使从网页移除，仍可能在仓库历史中访问。

静态站点无需后端。Vite `base: './'` 让资源适配 GitHub 项目站点 `https://flamindle.github.io/RUC_CourseMaterials/`。
