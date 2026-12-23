// AI生成
import {
  PK_ROUND_BONUS,
  PK_TARGET_SPOTS,
  SCENE_IDS,
  createLevel,
  findHit,
  shuffle
} from "@spot/shared";
import type { LevelData, SceneId, Spot } from "@spot/shared";

/** 把 32 位随机盐混入轮次，得到该轮独立的种子。 */
function roundSeed(salt: number, round: number): number {
  const r = Math.max(1, round);
  let x = (salt ^ Math.imul(r, 0x9e3779b1)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

/** 本局随机的场景顺序：四个场景洗牌，局内前几轮不重复。 */
export function roundScenes(salt: number): SceneId[] {
  return shuffle(SCENE_IDS, salt);
}

/**
 * 构建 PK 关卡：同一房间同一轮必须得到同一张图，所以由房间的随机盐 salt 决定；
 * 不同房间 / 不同局 salt 不同，场景与差异组合都随机。
 */
export function buildRoundLevel(
  round: number,
  target = PK_TARGET_SPOTS,
  salt = 0
): LevelData {
  const scenes = roundScenes(salt);
  const index = Math.max(0, round - 1) % scenes.length;
  const sceneId = scenes[index] ?? "cafe";
  return createLevel(sceneId, roundSeed(salt, round), target);
}

export type PickOutcome =
  | { kind: "hit"; spot: Spot }
  | { kind: "found"; spot: Spot }
  | { kind: "miss" }
  | { kind: "invalid" };

/** 服务端判定一次点击：命中新差异 / 点到已找到的差异 / 打空 / 非法坐标。 */
export function resolvePick(
  level: LevelData,
  foundIds: readonly string[],
  x: number,
  y: number
): PickOutcome {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { kind: "invalid" };
  if (x < 0 || x > 1000 || y < 0 || y > 700) return { kind: "invalid" };
  const spot = findHit(level.spots, x, y);
  if (!spot) return { kind: "miss" };
  if (foundIds.includes(spot.id)) return { kind: "found", spot };
  return { kind: "hit", spot };
}

export interface RoundScoreInput {
  playerId: string;
  roundScore: number;
}

/** 回合赢家：本回合得分最高；平分时把奖励给最后命中的人。 */
export function decideRoundWinner(
  scores: readonly RoundScoreInput[],
  lastHitBy: string | null
): string | null {
  if (scores.length === 0) return null;
  const sorted = scores.slice().sort((a, b) => b.roundScore - a.roundScore);
  const top = sorted[0];
  if (!top) return null;
  const second = sorted[1];
  if (second && second.roundScore === top.roundScore) {
    const tied = sorted.filter((item) => item.roundScore === top.roundScore).map((item) => item.playerId);
    if (lastHitBy && tied.includes(lastHitBy)) return lastHitBy;
    return null;
  }
  if (top.roundScore <= 0) return null;
  return top.playerId;
}

export function bonusForRound(winnerId: string | null): number {
  return winnerId ? PK_ROUND_BONUS : 0;
}