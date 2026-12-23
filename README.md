# 来找茬 · SPOT IT

一个移动端优先的「找不同」游戏，四张手绘感矢量插画、深色与珊瑚红点缀的纸面视觉。支持**单人闯关**与**2–4 人实时 PK**：一个人练眼力，几个人抢分数。

<p align="center">
  <img src="./docs/screenshots/01-home.png" width="230" alt="首页" />
  <img src="./docs/screenshots/03-solo-play.png" width="230" alt="单人闯关" />
  <img src="./docs/screenshots/07-pk-marks.png" width="230" alt="双人 PK" />
</p>

## 两种模式

| | 单人闯关 | 多人 PK（2–4 人） |
| --- | --- | --- |
| 场景 | 一个人，100 张关卡递进 | 2–4 人，联网抢同一张图 |
| 规则 | 60 秒找 5 处，点错扣 3 秒 | 3 回合，每回合 75 秒；2 人 5 处、3 人 6 处、4 人 7 处 |
| 计分 | 连击加分，剩余时间越多星级越高 | 每处 +100，回合最高分 +150 |
| 结束 | 找到全部或时间耗尽 | 三回合总分定胜负 |
| 存档 | 本机记录星级与最佳用时 | 房间保存在服务端内存 |

### 单人闯关

- 100 关，四个场景轮换：深夜咖啡馆、珊瑚海湾、深空补给站、森林营地。
- 每关 60 秒、5 处不同；点错一次扣 3 秒，并闪烁红色标记。
- 连续命中触发连击，每多连击一次额外 +20 分。
- 通关至少 1 星即可解锁下一关，星级与最佳用时保存在 `localStorage`。
- 三星条件：剩余时间 ≥ 45% 且失误 ≤ 1 次。

### 多人 PK（2–4 人）

- 4 位数字房间码，创建 / 加入，2–4 人成局。
- 3 回合，每回合 75 秒；差异数按人数为 5 / 6 / 7 处；每局从四个场景里随机抽 3 个不重复的场景，差异组合也随机，同一房间所有玩家看到同一张图。
- 差异先到先得：命中 +100 分，该处差异对全场同时标记，每人一种颜色。
- 点错扣 1 条命，并锁定 1.6 秒；本回合 3 条命耗尽后只能观战。
- 回合得分最高者额外 +150，三回合总分高者获胜。
- 实时同步全场分数、生命、已找到数量与标记位置；断线后刷新页面可恢复座位。

## 视觉与声音

- 白纸底 + 珊瑚红 `#ff2b4e` / 苔绿 `#16a34a` 点缀，克制的圆角与柔和阴影。
- 插画为程序化生成的 SVG：左侧原图、右侧变化图，同一份场景数据在客户端与服务端共享。
- 390px 设计基准，兼容 320px 小屏；桌面端以 560px 居中展示。
- 场景差异包含颜色、数量、方向、尺寸、图案五类变化，每关随机抽取 5 处。
- 背景音乐与音效由 Web Audio API 程序化合成（无需音频文件）：四小节轻快循环 BGM，配合按钮点击、命中、点错、连击升调、倒计时滴答、回合/整局胜负等音效。
- 右上角扬声器按钮可分别开关「背景音乐」与「音效」，偏好保存在 `localStorage`；首次触摸/点击后自动解锁播放，页面切到后台时 BGM 自动暂停。
- 尊重 `prefers-reduced-motion`，标记与结算动画可降级。

> 关于「AI生成」：交付文件由系统自动加注合规标记，不影响页面内的视觉与交互。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | Vue 3、TypeScript、Pinia、Vue Router、Vite |
| 后端 | Express 4、Socket.IO 4、Node.js 20 |
| 共享 | `@spot/shared`：类型、Socket 事件契约、场景插画、关卡生成、命中判定 |
| 样式 | 原生 CSS + 设计变量，无 UI 组件库 |
| 图标 | `@lucide/vue` |
| 登录 | `@peigexing/auth-kit`（培歌行统一登录，与黄金矿工等站共享 Cookie） |
| 测试/截图 | Vitest、socket.io-client、puppeteer-core |

## 快速开始

要求 Node.js **20+**。

```bash
npm install
npm run dev
```

- 前端：<http://localhost:5173>
- 后端：<http://localhost:3001>
- Vite 已代理 `/api` 与 `/socket.io` 到 3001 端口。

端口被占用时可以指定：

```bash
PORT=3002 VITE_PROXY_TARGET=http://127.0.0.1:3002 VITE_PORT=5180 npm run dev
```

（Windows PowerShell：`$env:PORT=3002; npm run dev`，同时需配合 `$env:VITE_PROXY_TARGET`。）

### 生产构建

```bash
npm run build
npm start
```

构建后 Express 直接托管 `client/dist`，访问 <http://localhost:3001>。同一局域网的手机使用电脑的局域网 IP（启动日志会打印）访问。

### 环境变量

| 变量 | 作用 | 默认值 |
| --- | --- | --- |
| `PORT` | Express / Socket.IO 端口 | `3001` |
| `VITE_PORT` | Vite 开发端口 | `5173` |
| `VITE_PROXY_TARGET` | Vite 代理的后端地址 | `http://127.0.0.1:3001` |
| `VITE_SOCKET_URL` | 前端连接独立部署的 Socket.IO 地址 | 同源 |
| `VITE_AUTH_API_BASE` | 登录接口前缀（同域相对路径时留空） | 空 |
| `AUTH_VERIFY_URL` | 服务端内网验票地址 | `http://127.0.0.1:8787/api/auth/verify` |

### 登录（可选，不登录也能玩）

接入培歌行统一登录（`@peigexing/auth-kit`，依赖同级目录 `../shared-auth` 构建产物）：

- 首页、多人 PK 顶栏有「登录 / 昵称 + 退出」按钮，弹窗内用邮箱验证码登录；游客可照常闯关、建房。
- 已登录时 PK 页昵称自动填入（最多 10 字），仍可手动修改；服务端握手时验一次共享 Cookie（`p_session`），昵称留空时可回退为登录用户名。
- 线上由主站 Nginx 的 `/api/auth` 反代到 8787 端口验票；本地 Vite 已代理 `/api/auth` 到 `http://127.0.0.1:8787`（可用 `VITE_AUTH_TARGET` 覆盖）。
- 部署时需确保服务器 `/opt/shared-auth/dist` 存在，`npm ci` 会自动软链 `@peigexing/auth-kit`。

## 项目结构

```text
.
├─ client/                       # Vue 3 移动端
│  ├─ src/
│  │  ├─ components/             # 品牌、顶栏、场景画板、规则抽屉、Toast
│  │  ├─ views/                  # 首页、关卡列表、单人游戏、PK 入口、PK 房间
│  │  ├─ stores/                 # 单人存档、PK 房间、UI 状态
│  │  ├─ lib/                    # Socket 封装、剪贴板
│  │  └─ styles/                 # 设计系统
│  └─ vite.config.ts
├─ server/                       # Express + Socket.IO
│  ├─ src/
│  │  ├─ game.ts                 # 纯函数：关卡、命中、回合胜负
│  │  ├─ room-manager.ts         # 房间状态机、计时器、计分、重连
│  │  ├─ server.ts               # HTTP / Socket 入口与静态托管
│  │  └─ index.ts
│  └─ tests/                     # 规则与房间测试
├─ shared/src/
│  ├─ types.ts                   # 类型、常量、Socket 契约
│  ├─ levels.ts                  # 关卡生成、SVG 渲染、命中判定
│  └─ scenes/                    # 四张场景插画
├─ scripts/                      # 截图与联机流程验证脚本（开发用）
└─ docs/screenshots/             # README 截图
```

## 场景与关卡

场景以 1000 × 700 的 SVG 坐标系绘制，每个场景提供：

- `spots`：8 个差异候选的坐标与命中半径；
- `render(side, diff)`：左图 / 右图两版渲染，右图对选中差异应用变化。

同一份场景代码同时用于客户端渲染与服务端命中判定，所以**画面与判定永远一致**。关卡由 `createLevel(sceneId, seed, count)` 确定性生成，同一种子在任何设备上都是同一张图。

## 房间状态机

```text
lobby ──start──▶ countdown(3s) ──▶ playing(75s)
                                       │
                    全部找到 / 时间到 / 双方生命耗尽
                                       ▼
                                  roundResult ──host next──▶ countdown …
                                       │
                           第 3 回合结束 ──▶ matchResult ──restart──▶ lobby
```

- 服务端每 250ms 检查倒计时与回合超时，状态变化即广播 `room:state`。
- 每个玩家收到的是**个性化快照**：`you.id` 与自己的锁定时间；双方分数、生命、已找到差异均可见。
- 关键事件：`room:create`、`room:join`、`room:rejoin`、`room:leave`、`game:start`、`game:pick`、`game:next-round`、`game:restart`。
- 服务端广播：`room:state`、`room:notice`、`room:closed`。
- 命中由服务端判定：150ms 防连点、坐标范围校验、重复差异不扣命。
- 房间保存在内存中，2 小时无活动回收；进程重启后房间清空。

## 测试与验证

```bash
npm test          # 规则函数、房间状态机、真实 Socket 对局
npm run typecheck # shared + client + server 类型检查
npm run build     # 生产构建
```

联机流程与截图脚本（需要本机 Chrome，端口可通过 `SPOT_BASE` 指定）：

```bash
node scripts/socket-check.mjs   # 两个客户端完整跑通建房 / 加入 / 开始 / 命中
node scripts/pk-flow.mjs        # 真实浏览器双开，跑完三回合并截图
node scripts/shots.mjs          # 生成首页、关卡、游戏、PK 入口截图
```

## 设计取舍与已知边界

- **娱乐向判定**：差异坐标随场景数据下发到客户端，方便渲染；服务端仍做权威判定，但未针对「读源码」做额外混淆。适合朋友间对局。
- **房间无持久化**：内存房间，进程重启丢失；身份恢复依赖标签页的 `sessionStorage`，关闭标签页后需重新加入。
- **单人存档在本机**：换设备不继承进度。
- **多人同局**：PK 需要多台设备或多个浏览器标签页；同一标签页只能代表一名玩家。
- **无账号体系**：昵称与头像颜色按加入顺序分配，不做账号与好友系统。

---

两张图，五处不同，一点点好胜心。