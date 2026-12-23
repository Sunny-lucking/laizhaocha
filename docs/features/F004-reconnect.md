---
topics: [feature, realtime]
doc_kind: spec
created: 2026-12-18
status: done
---

# F004 · 断线重连与标签页会话隔离

## 目标

刷新页面不丢座位；同一浏览器打开两个标签页时，两位玩家互不覆盖。

## 方案

- 房间会话（`code` + `token`）写入 `sessionStorage`：每个标签页独立，刷新保留，关标签页失效。
- `socket.on("connect")` 时自动 `room:rejoin`；失败则清空会话并回到入口。
- 服务端 `rejoinRoom` 重新绑定 `socket.id` 并广播完整快照。
- 昵称仍存 `localStorage`，方便复用。

## 验收

- PK 对局中刷新任一标签页，座位、分数、生命恢复正常。
- 同一浏览器双开标签页可分别代表两名玩家，互不串号。