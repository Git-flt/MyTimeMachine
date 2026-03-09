# Deployment Guide

## 当前形态判断
- 前端：静态站点（HTML/CSS/JS）
- 动态：本地/可选 API 演示（`/api/*`），尚未强绑定线上后端

## 推荐路线（最佳实践）
1. **现在**：Cloudflare Pages 部署静态前端（也可先用 GitHub Pages）
2. **后续动态化**：接 Cloudflare Workers（或其他 API）
3. 前端通过 `window.MTM_API_BASE` 切换 API 根地址

---

## 方案 A：Cloudflare Pages（推荐）
1. 在 Cloudflare Pages 连接 GitHub 仓库
2. 构建设置：
   - Build command: 留空（纯静态）
   - Build output directory: `/`
3. 部署后得到域名，例如：`https://mytimemachine.pages.dev`
4. 如有后端 API，前端可通过参数临时切换：
   - `?source=mock-api-http&apiBase=https://api.example.com`

### 生产建议
- 自定义域名 + HTTPS
- 打开 Cloudflare 缓存与压缩
- API 与前端分域时，配置 CORS 白名单

---

## 方案 B：GitHub Pages（快速上线）
1. GitHub 仓库 Settings → Pages
2. Source 选 `Deploy from a branch`
3. Branch 选 `main` / root
4. 保存后等待发布

> 适合快速展示静态版本；后续接动态 API 时，建议迁移到 Cloudflare Pages/Workers 或 Vercel。

---

## CI 验证（已配置）
- 文件：`.github/workflows/verify.yml`
- 触发：PR / Push
- 执行：`npm ci && npm test`
- 目标：确保每次提交在发布前通过完整 verify 链路


## Cloudflare Pages 详细手册

- 见：`CLOUDFLARE_PAGES.md`（完整控制台步骤 + 最佳实践 + 回滚清单）
