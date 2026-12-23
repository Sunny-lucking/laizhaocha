---
topics: [feature, solo]
doc_kind: spec
created: 2026-12-18
status: done
---

# F001 · 单人闯关

## 目标

一个人也能完整玩下去：8 关递进、60 秒限时、星级与本地存档。

## 规则

- 每关 60 秒，5 处差异。
- 点错扣 3 秒并闪烁红色标记；命中一处 +100，连击每层额外 +20。
- 星级：剩余 ≥ 45% 且失误 ≤ 1 → 3 星；剩余 ≥ 20% 或失误 ≤ 3 → 2 星；其余 1 星。
- 至少 1 星解锁下一关。

## 实现

- `client/src/views/SoloView.vue`：关卡网格、锁定态、进度环。
- `client/src/views/SoloPlayView.vue`：倒计时、连击、结算面板。
- `client/src/stores/solo.ts`：`localStorage` 存档（星级、最佳用时）。
- 关卡表位于 `shared/src/levels.ts` 的 `SOLO_STAGES`。

## 验收

- 8 关全部可进入（顺序解锁）。
- 时间耗尽与全部找到分别进入失败 / 成功结算。
- 刷新页面后星级与最佳用时保留。