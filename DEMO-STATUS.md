# MyTimeMachine Demo 状态（持续更新）

## 当前可演示能力
- 首页复古纸感 + 关键词 + 分区导航
- 回忆时间轴（卡片）
- Flashback Stories（样例故事）
- Memory Wall（本地持久）
- Flashback Chat（本地持久）
- 十年专题页（含时代背景/社会语境/媒介形态/代表作品/关键词）
- 专题关键词筛选
- 基础分享入口（X/Reddit/微信二维码/头条/LinkedIn/RSS）
- Demo级防刷（8秒限频）+ 基础输入净化
- 最小 UI 自动化 smoke（Playwright）：首页加载 / 主题切换 / 年代筛选

## 运行方式
```bash
python3 -m http.server 8090
```
访问：`http://localhost:8090`

## 已知限制（下一阶段）
- 互动数据仍在 localStorage，未接入真实后端
- 缺少账号体系与审核后台
- 缺少自动化 UI 测试（当前为 smoke）


快速启动：`./scripts/run-demo.sh 8090`

UI 自动化：`./scripts/ui-smoke.sh 8090`
一键验证：`./scripts/verify.sh 8090`


## v3 in progress
- Longform research template enabled on decade page
- Deep-dive schema (`deepDives`) added for future research ingestion


- 品牌文案已统一为“人生宫殿”叙事（首页与专题页一致）

- Wall/Chat 后端最小接口草案已落地：`docs/backend-contract.md`
- 前端数据层已抽象为可切换数据源（local / mock-api）

- Mock API HTTP 服务已新增：`/api/wall`、`/api/chat`（内存实现）
- 新增契约级 UI smoke：发帖后列表更新
- 429 限频契约测试已补齐（wall/chat）
- Mock API 已完成分层重构：`router -> service -> store`
- mock-api 已支持 file-store 持久化模式（JSON 文件）
- 新增重启后数据保留验证：`scripts/persistence-smoke.sh`
- file-store 已加入并发写保护（写队列）
- file-store 已启用原子写（tmp + rename）
- 已新增故障注入恢复验证（tmp 残留场景）
- file-store 已支持备份轮转（3 份）并通过 smoke
- backupCount 已支持环境变量配置：`MTM_STORE_BACKUP_COUNT`
- run-mock-api.sh 已参数化并增加参数合法性校验
- 新增一键环境体检：`scripts/doctor.sh`（端口/依赖/权限/可写性）
- 已支持一键开发启动/停止：`scripts/start-dev.sh` / `scripts/stop-dev.sh`
- 已新增状态查看脚本：`scripts/status-dev.sh`（PID/端口/日志尾）
- 已新增重启脚本：`scripts/restart-dev.sh`（stop + start + status）
