# Cloudflare Pages 部署手册（MyTimeMachine）

> 目标：把当前静态前端快速、稳定上线，并为后续 API 动态化预留演进路径。

## 0. 当前项目形态（结论）

- 前端：静态站（`index.html` + `css/` + `js/`）
- 数据：默认 localStorage；可切换到 `/api/*`
- 推荐：**Cloudflare Pages 托管前端 + 后续接 Cloudflare Workers API**

---

## 1. 上线前准备（本地）

在仓库根目录执行：

```bash
cd /opt/project/MyTimeMachine
npm ci
npm test
```

通过标准：
- 控制台出现：`[verify:brief] ✅ PASS ...`
- `test-results/verify-latest.json` 存在且 `status=passed`

---

## 2. Cloudflare Pages 控制台部署（一步步）

1. 打开 Cloudflare Dashboard
2. 进入 **Workers & Pages** → **Create application** → **Pages**
3. 选择 **Connect to Git**，授权并选择仓库 `Git-flt/MyTimeMachine`
4. 配置构建参数：
   - **Framework preset**: `None`
   - **Build command**: 留空（纯静态）
   - **Build output directory**: `/`
   - **Root directory**: `/`（默认）
5. 点击 **Save and Deploy**
6. 首次部署完成后会得到：`https://<project>.pages.dev`

---

## 3. 分支与环境策略（强烈建议）

- 生产环境：`main`
- 预发布环境：`develop`（或 `staging`）
- 开启 Preview Deployments（PR 自动预览）

建议规则：
- 仅 `main` 对应正式域名
- 任何 UI/API 变更先走 PR + 预览链接验收

---

## 4. 自定义域名与 HTTPS

1. Pages 项目 → **Custom domains** → Add domain
2. 按提示添加 DNS 记录（建议 CNAME）
3. 等待证书签发（通常几分钟内）

最佳实践：
- 统一使用 HTTPS
- 开启 **Always Use HTTPS**
- 开启 **Auto Minify**（HTML/CSS/JS）
- 开启 **Brotli** 压缩

---

## 5. API 演进（前端已支持）

前端支持通过 `apiBase` 切换后端地址：

```text
?source=mock-api-http&apiBase=https://api.example.com
```

说明：
- 不传 `apiBase` 时，默认请求同域 `/api/*`
- 后续接 Workers 时，只需把 `apiBase` 指向 Worker 域名，前端无需大改

---

## 6. CORS / 安全配置（后端上线时）

如果前后端跨域：
- API 仅允许你的站点域名（白名单）
- 禁止 `*` 放开写接口
- 对 POST 接口加基础频控（rate-limit）

建议响应头：
- `Content-Security-Policy`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`

---

## 7. 回滚与应急

### 回滚代码

```bash
git log --oneline -n 10
git revert <bad_commit_hash>
git push origin main
```

Cloudflare Pages 会自动触发新部署，通常 1~3 分钟恢复。

### 紧急止血
- 临时回退到上一个已知稳定 commit
- 关闭有风险的新入口（例如隐藏新按钮或开关）
- 在 PR 流程补充对应回归测试

---

## 8. 发布检查清单（可直接照抄）

- [ ] `npm test` 全通过
- [ ] 主页 + decades 页面手工验收
- [ ] 移动端关键视图检查
- [ ] 预览链接验收通过
- [ ] main 合并后观察线上 10 分钟
- [ ] 如接 API：检查 CORS、限频、错误码

---

## 9. 常见坑位

1. **Build output 填错**
   - 纯静态仓库应填 `/`，不是 `dist`
2. **API 写死相对路径**
   - 已通过 `apiBase` 规避
3. **未做分支隔离，直接 main 试验**
   - 用 preview 先看再合并
4. **上线后无回滚预案**
   - 至少保留最近稳定 commit 标签

---

## 10. 下一步优化建议（按优先级）

1. 接 Cloudflare Turnstile（防垃圾提交）
2. 接 Cloudflare Workers + D1（Wall/Chat 最小后端）
3. 接 Cloudflare Analytics（无侵入统计）
4. 为 `/api/*` 增加统一错误码与请求 ID

