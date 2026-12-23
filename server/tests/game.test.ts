// AI生成
import { describe, expect, it } from "vitest";
import { SCENES, createLevel, findHit, starRating } from "@spot/shared";
import { buildRoundLevel, decideRoundWinner, resolvePick } from "../src/game.js";
import { RoomManager } from "../src/room-manager.js";

describe("关卡生成", () => {
  it("同一场景与种子生成相同的差异集合", () => {
    const a = createLevel("cafe", 1201, 5);
    const b = createLevel("cafe", 1201, 5);
    expect(a.diffIds).toEqual(b.diffIds);
    expect(a.spots).toHaveLength(5);
  });

  it("PK 关卡由本局盐值随机：同盐可复现、一局内场景不重复、换盐会换图", () => {
    const salt = 20261219;
    // 同一房间同一轮必须得到同一张图
    const a = buildRoundLevel(1, 5, salt);
    const b = buildRoundLevel(1, 5, salt);
    expect(a.sceneId).toBe(b.sceneId);
    expect(a.diffIds).toEqual(b.diffIds);

    // 一局 3 轮的场景互不重复，都来自四个场景
    const scenes = [1, 2, 3].map((round) => buildRoundLevel(round, 5, salt).sceneId);
    expect(new Set(scenes).size).toBe(3);
    for (const sceneId of scenes) expect(Object.keys(SCENES)).toContain(sceneId);

    // 换盐后场景和差异组合会变化
    const firstScenes = new Set<string>();
    const firstDiffs = new Set<string>();
    for (let i = 1; i <= 30; i += 1) {
      const lvl = buildRoundLevel(1, 5, i * 7919 + 13);
      firstScenes.add(lvl.sceneId);
      firstDiffs.add(lvl.sceneId + ":" + lvl.diffIds.slice().sort().join(","));
    }
    expect(firstScenes.size).toBeGreaterThan(1);
    expect(firstDiffs.size).toBeGreaterThan(1);
  });
});

describe("命中判定", () => {
  const level = createLevel("cafe", 1201, 5);
  const spot = level.spots[0];

  it("命中差异中心", () => {
    expect(spot).toBeTruthy();
    const hit = findHit(level.spots, spot!.x, spot!.y);
    expect(hit?.id).toBe(spot!.id);
  });

  it("区分重复命中、打空与非法坐标", () => {
    expect(spot).toBeTruthy();
    const first = resolvePick(level, [], spot!.x, spot!.y);
    expect(first.kind).toBe("hit");
    const again = resolvePick(level, [spot!.id], spot!.x, spot!.y);
    expect(again.kind).toBe("found");
    expect(resolvePick(level, [], 5, 5).kind).toBe("miss");
    expect(resolvePick(level, [], -20, 900).kind).toBe("invalid");
  });
});

describe("回合胜负", () => {
  it("平分时由最后命中者获胜，无人得分则平局", () => {
    expect(decideRoundWinner([{ playerId: "a", roundScore: 200 }, { playerId: "b", roundScore: 200 }], "b")).toBe("b");
    expect(decideRoundWinner([{ playerId: "a", roundScore: 0 }, { playerId: "b", roundScore: 0 }], null)).toBeNull();
    expect(decideRoundWinner([{ playerId: "a", roundScore: 300 }, { playerId: "b", roundScore: 100 }], "b")).toBe("a");
  });
});

describe("星级", () => {
  it("按剩余时间与失误计算", () => {
    expect(starRating(50_000, 60_000, 1)).toBe(3);
    expect(starRating(20_000, 60_000, 2)).toBe(2);
    expect(starRating(3_000, 60_000, 5)).toBe(1);
  });
});

describe("房间状态机", () => {
  it("建房、加入、开始并计分", () => {
    let now = 1_000_000;
    const manager = new RoomManager({ now: () => now });
    const host = manager.createRoom("s1", { name: "房主" });
    expect(host.ok).toBe(true);
    if (!host.ok) return;
    const guest = manager.joinRoom("s2", { code: host.data.code, name: "挑战者" });
    expect(guest.ok).toBe(true);

    expect(manager.startGame("s1").ok).toBe(true);
    now += 3_200;
    manager.tick();

    const snapshots = manager.snapshotsForRoom(host.data.code);
    expect(snapshots).toHaveLength(2);
    const me = snapshots.find((entry) => entry.socketId === "s1");
    const level = me?.state.room.round?.level;
    expect(level).toBeTruthy();
    const spot = level!.spots[0];
    expect(spot).toBeTruthy();
    const pick = manager.pick("s1", { x: spot!.x, y: spot!.y });
    expect(pick.ok).toBe(true);
    if (pick.ok) expect(pick.data.hit).toBe(true);
    const after = manager.snapshotsForRoom(host.data.code).find((entry) => entry.socketId === "s1");
    expect(after?.state.room.players.find((player) => player.id === after?.state.you.id)?.score).toBe(100);
  });
});