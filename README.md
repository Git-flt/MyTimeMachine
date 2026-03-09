# MyTimeMachine · Demo v1

一个“文化怀旧”方向的网站样板，主打漫画 / 动画 / 游戏 + 社区回忆互动。

## 架构（先搭架子）

- `index.html`：页面骨架（Hero、分区、时间轴、故事、回忆墙、聊天室）
- `css/style.css`：复古纸感视觉系统 + 响应式布局
- `js/data.js`：Demo 种子数据（时间轴/故事/初始帖子）
- `js/app.js`：交互逻辑（渲染、发帖、聊天、localStorage）

### 模块分层

1. **内容层（Content）**
   - timeline / stories / zones 文案与素材
2. **互动层（Interaction）**
   - Memory Wall（社区留言）
   - Flashback Chat（轻量实时感，当前为本地持久）
3. **体验层（UX/UI）**
   - Paper + Cartoon 的情绪风格
   - 移动端优先、低动效兼容（prefers-reduced-motion）

## 运行 Demo

```bash
cd /opt/project/MyTimeMachine
python3 -m http.server 8090
```

打开：`http://localhost:8090`

## 验证

```bash
# 一键验证（推荐）
npm test
# 或
npm run verify

# 仍可直接脚本执行
./scripts/verify.sh 8090 18091 18092

# 分步执行
npm run test:smoke
npm run test:ui
npm run test:contract
npm run test:persistence
```


## 下一步建议

- 接入真实后端（用户、帖子、聊天室）
- 增加“按十年发展史”专题（你后续深挖动漫史可直接落地）
- 增加图片上传与内容审核
- 增加 RSS/订阅真实产出


## 新增页面

- `pages/decades.html`：十年专题档案页（承接后续深挖内容）。


## 社区安全（Demo级）

- 回忆墙与聊天加入 8 秒基础限频（前端本地）
- 输入做基础净化（移除 `<` `>`）
- 说明：当前仅 Demo 级防护，正式版需服务端鉴权与审计


## 十年专题数据结构（v2）

`decadeDocs` 已支持字段：`decade/title/context/social/media/representatives/keywords`，方便后续补全你的深度研究内容。

- 支持明暗主题切换（localStorage 记忆）


快速启动：`./scripts/run-demo.sh 8090`

- UI 一致性：统一分区标题样式与交互控件视觉层级


## v3 方向（已启动）

- 新增专题长文模板（社会背景/代表作/影响链路/结论要点）
- 新增 `deepDives` 数据结构，承接后续深度研究


- 品牌文案已统一为“人生宫殿”叙事（首页与专题页一致）

## 后端最小接口草案

- 见：`docs/backend-contract.md`（Wall/Chat 的 GET/POST、校验、限频、错误码）
- 前端已引入数据源抽象：`js/repository.js`
  - 默认：`local`（localStorage）
  - 可切换：`window.MTM_DATA_SOURCE = "mock-api"`（内存 mock）


## Mock API 运行

```bash
./scripts/run-mock-api.sh 8091
# 打开 http://127.0.0.1:8091/index.html?source=mock-api-http
```

- 合约测试现覆盖：wall/chat 发帖显示 + 429 限频返回。

- Mock API 服务已按 `router -> service -> store` 分层，便于后续接真实 DB。


## Mock API 持久化模式（file-store）

```bash
MTM_STORE_MODE=file MTM_STORE_FILE=./data/mock-api-store.json ./scripts/run-mock-api.sh 18091
```
- file-store 已加入最小写队列，降低并发写 JSON 的覆盖风险。
- file-store 写入已升级为“tmp 文件 + rename”原子替换，降低异常中断损坏风险。
- 新增故障注入恢复 smoke：`scripts/persistence-fault-smoke.sh`（验证 tmp 残留不破坏主数据读取）。
- file-store 已支持备份轮转（默认保留最近 3 份 `.bak.N`）。


### file-store 备份份数配置

通过环境变量控制：

```bash
MTM_STORE_MODE=file \
MTM_STORE_FILE=./data/mock-api-store.json \
MTM_STORE_BACKUP_COUNT=3 \
./scripts/run-mock-api.sh 18091
```

建议值：
- dev：1~2
- staging：3
- prod：5（视磁盘和写入频率调整）


### run-mock-api 参数化启动

```bash
# 参数：port mode storeFile backupCount
./scripts/run-mock-api.sh 18091 memory ./data/mock-api-store.json 3
./scripts/run-mock-api.sh 18091 file ./data/mock-api-store.json 5
```


## 环境体检（doctor）

```bash
# 参数：port mode storeFile backupCount
./scripts/doctor.sh 18091 file ./data/mock-api-store.json 3
```


## 一键开发启动

```bash
# 启动：webPort apiPort mode storeFile backupCount
./scripts/start-dev.sh 8095 18095 file ./data/mock-api-store.json 3

# 停止
./scripts/stop-dev.sh
```

```bash
# 查看状态（PID/端口/日志尾）
./scripts/status-dev.sh 8095 18095
```

```bash
# 重启（stop + start + status）
./scripts/restart-dev.sh 8095 18095 file ./data/mock-api-store.json 3
```


## 回滚（按 commit）

```bash
# 1) 查看最近提交
git log --oneline -n 10

# 2) 安全回滚（推荐，保留历史）
git revert <commit_hash>

# 3) 紧急回退到指定提交（会改写工作区，慎用）
git reset --hard <commit_hash>
```

建议：默认优先 `revert`，除非你明确要重写历史。


## 部署

- 见：`DEPLOYMENT.md`（Cloudflare Pages / GitHub Pages / CI）

### API 地址切换（前端）

- 默认请求同域：`/api/*`
- 可通过 URL 参数覆盖：`?source=mock-api-http&apiBase=https://api.example.com`


- Cloudflare Pages 详细部署：`CLOUDFLARE_PAGES.md`
