// AI生成
/** 来找茬 · 前后端共享的类型、常量与 Socket 事件契约。 */

export const SCENE_WIDTH = 1000;
export const SCENE_HEIGHT = 700;
export const SCENE_ASPECT = "1000 / 700";

/** 单人闯关 */
export const SOLO_SECONDS = 60;
export const SOLO_TARGET_SPOTS = 5;
export const SOLO_MISS_PENALTY_MS = 3000;
export const SOLO_MAX_STARS = 3;

/** 双人 PK */
export const PK_ROUNDS = 3;
export const PK_ROUND_SECONDS = 75;
export const PK_MIN_PLAYERS = 2;
export const PK_MAX_PLAYERS = 4;
export const PK_TARGET_SPOTS = 5;
export const PK_MARK_COLORS = ["#16a34a", "#6f8cff", "#f59e0b", "#8b5cf6"] as const;
export const PK_LIVES = 3;

/** 人数越多，差异越多：2 人 5 处、3 人 6 处、4 人 7 处。 */
export function pkTargetSpots(playerCount: number): number {
  if (playerCount >= 4) return 7;
  if (playerCount === 3) return 6;
  return 5;
}
export const PK_HIT_POINTS = 100;
export const PK_ROUND_BONUS = 150;
export const PK_MISS_LOCK_MS = 1600;
export const PK_COUNTDOWN_MS = 3000;
export const PK_MAX_NAME_LENGTH = 10;

export type SceneId = "cafe" | "ocean" | "space" | "camp";

export interface SceneMeta {
  id: SceneId;
  name: string;
  en: string;
  tagline: string;
  accent: string;
  tint: string;
}

export interface Spot {
  id: string;
  x: number;
  y: number;
  r: number;
}

export interface LevelData {
  sceneId: SceneId;
  seed: number;
  diffIds: string[];
  spots: Spot[];
}

/** 场景定义：一份坐标表 + 一个纯函数渲染器。 */
export interface SceneDefinition {
  meta: SceneMeta;
  spots: Spot[];
  render: (side: "left" | "right", diff: ReadonlySet<string>) => string;
}

export interface SoloStage {
  id: string;
  name: string;
  sceneId: SceneId;
  seed: number;
  hint: string;
}

export type RoomPhase = "lobby" | "countdown" | "playing" | "roundResult" | "matchResult";

export interface RoomPlayerView {
  id: string;
  name: string;
  avatar: number;
  isHost: boolean;
  connected: boolean;
  score: number;
  foundCount: number;
  lives: number;
  lockedUntil: number;
  roundScore: number;
}

export interface FoundMark {
  spotId: string;
  playerId: string;
  name: string;
  at: number;
}

export interface RoundView {
  round: number;
  totalRounds: number;
  level: LevelData;
  endsAt: number;
  found: FoundMark[];
  roundWinnerId: string | null;
  roundWinnerName: string | null;
}

export interface RoomView {
  code: string;
  phase: RoomPhase;
  hostId: string;
  players: RoomPlayerView[];
  round: RoundView | null;
  roundWinners: { round: number; playerId: string; name: string }[];
  matchWinnerId: string | null;
  matchWinnerName: string | null;
  countdownEndsAt: number | null;
  serverNow: number;
  createdAt: number;
}

export interface YouView {
  id: string;
  lockedUntil: number;
}

export interface RoomSnapshot {
  room: RoomView;
  you: YouView;
}

export interface SessionCreated {
  code: string;
  token: string;
  state: RoomSnapshot;
}

export interface JoinRoomInput {
  code: string;
  name: string;
}

export interface CreateRoomInput {
  name: string;
}

export interface ActionError {
  code:
    | "VALIDATION"
    | "ROOM_NOT_FOUND"
    | "NAME_TAKEN"
    | "ROOM_FULL"
    | "NOT_HOST"
    | "NOT_IN_ROOM"
    | "NOT_ALLOWED"
    | "INVALID_PHASE"
    | "GAME_STARTED"
    | "RATE_LIMITED"
    | "SERVER_ERROR";
  message: string;
}

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: ActionError };

export interface RoomNotice {
  level: "info" | "error" | "success";
  message: string;
}

export interface RoomClosedPayload {
  code: string;
  reason: string;
}

export interface PickResult {
  hit: boolean;
  spotId: string | null;
  foundByMe: boolean;
  points: number;
  spot: Spot | null;
}

/** 客户端 → 服务端事件。 */
export interface ClientToServerEvents {
  "room:create": (
    input: CreateRoomInput,
    ack: (result: ActionResult<SessionCreated>) => void
  ) => void;
  "room:join": (
    input: JoinRoomInput,
    ack: (result: ActionResult<SessionCreated>) => void
  ) => void;
  "room:rejoin": (
    input: { code: string; token: string },
    ack: (result: ActionResult<SessionCreated>) => void
  ) => void;
  "room:leave": (ack: (result: ActionResult) => void) => void;
  "game:start": (ack: (result: ActionResult) => void) => void;
  "game:pick": (
    input: { x: number; y: number },
    ack: (result: ActionResult<PickResult>) => void
  ) => void;
  "game:next-round": (ack: (result: ActionResult) => void) => void;
  "game:restart": (ack: (result: ActionResult) => void) => void;
}

/** 服务端 → 客户端事件。 */
export interface ServerToClientEvents {
  "room:state": (state: RoomSnapshot) => void;
  "room:notice": (notice: RoomNotice) => void;
  "room:closed": (payload: RoomClosedPayload) => void;
}

export const AVATAR_PRESETS = [
  { bg: "#ff2b4e", fg: "#fff7ef", label: "珊瑚" },
  { bg: "#16a34a", fg: "#fff7ef", label: "苔绿" },
  { bg: "#f59e0b", fg: "#1b1b1f", label: "琥珀" },
  { bg: "#6f8cff", fg: "#fff7ef", label: "远山" },
  { bg: "#ff8fb8", fg: "#1b1b1f", label: "蜜桃" },
  { bg: "#8b5cf6", fg: "#fff7ef", label: "紫罗兰" }
] as const;

/** 星级：用时越少、失误越少，星越多。 */
export function starRating(remainingMs: number, limitMs: number, misses: number): 1 | 2 | 3 {
  const ratio = limitMs > 0 ? remainingMs / limitMs : 0;
  if (ratio >= 0.45 && misses <= 1) return 3;
  if (ratio >= 0.2 || misses <= 3) return 2;
  return 1;
}