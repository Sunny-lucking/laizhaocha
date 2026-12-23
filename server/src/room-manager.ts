// AI生成
import { randomBytes } from "node:crypto";
import {
  AVATAR_PRESETS,
  PK_COUNTDOWN_MS,
  PK_HIT_POINTS,
  PK_LIVES,
  PK_MAX_NAME_LENGTH,
  PK_MAX_PLAYERS,
  PK_MIN_PLAYERS,
  PK_MISS_LOCK_MS,
  PK_ROUNDS,
  PK_ROUND_SECONDS,
  pkTargetSpots
} from "@spot/shared";
import type {
  ActionResult,
  ActionError,
  CreateRoomInput,
  FoundMark,
  JoinRoomInput,
  LevelData,
  PickResult,
  RoomPhase,
  RoomSnapshot,
  RoomView,
  SessionCreated
} from "@spot/shared";
import { buildRoundLevel, decideRoundWinner, resolvePick } from "./game.js";

const ROOM_IDLE_MS = 2 * 60 * 60 * 1000;
const PICK_COOLDOWN_MS = 150;

export class GameError extends Error {
  constructor(
    readonly code: ActionError["code"],
    message: string
  ) {
    super(message);
    this.name = "GameError";
  }
}

interface Player {
  id: string;
  token: string;
  name: string;
  avatar: number;
  socketId: string | null;
  connected: boolean;
  isHost: boolean;
  score: number;
  roundScore: number;
  found: string[];
  lives: number;
  lockedUntil: number;
  lastPickAt: number;
}

interface RoundWinner {
  round: number;
  playerId: string;
  name: string;
}

interface Room {
  code: string;
  phase: RoomPhase;
  players: Player[];
  round: number;
  totalRounds: number;
  level: LevelData | null;
  /** 本局随机盐：开局时重掷，决定每轮的场景与差异组合。 */
  salt: number;
  roundEndsAt: number;
  found: FoundMark[];
  roundWinnerId: string | null;
  roundWinners: RoundWinner[];
  matchWinnerId: string | null;
  countdownEndsAt: number;
  createdAt: number;
  updatedAt: number;
}

export interface RoomManagerOptions {
  onRoomUpdate?: (code: string) => void;
  now?: () => number;
}

function cleanName(raw: string): string {
  const name = raw.trim().replace(/\s+/g, " ");
  if (name.length < 1) throw new GameError("VALIDATION", "请输入昵称");
  if (name.length > PK_MAX_NAME_LENGTH) throw new GameError("VALIDATION", `昵称最多 ${PK_MAX_NAME_LENGTH} 个字`);
  return name;
}

export class RoomManager {
  private readonly rooms = new Map<string, Room>();
  private readonly sockets = new Map<string, { code: string; token: string }>();
  private readonly tokens = new Map<string, string>();
  private readonly now: () => number;
  private readonly onRoomUpdate?: (code: string) => void;

  constructor(options: RoomManagerOptions = {}) {
    this.now = options.now ?? (() => Date.now());
    this.onRoomUpdate = options.onRoomUpdate;
  }

  createRoom(socketId: string, input: CreateRoomInput): ActionResult<SessionCreated> {
    const name = cleanName(input?.name ?? "");
    const now = this.now();
    const room: Room = {
      code: this.uniqueCode(),
      phase: "lobby",
      players: [],
      round: 0,
      totalRounds: PK_ROUNDS,
      level: null,
      salt: 0,
      roundEndsAt: 0,
      found: [],
      roundWinnerId: null,
      roundWinners: [],
      matchWinnerId: null,
      countdownEndsAt: 0,
      createdAt: now,
      updatedAt: now
    };
    const player = this.newPlayer(name, true, 0);
    player.socketId = socketId;
    room.players.push(player);
    this.rooms.set(room.code, room);
    this.bind(socketId, room.code, player.token);
    this.touch(room);
    return { ok: true, data: { code: room.code, token: player.token, state: this.snapshot(room, player.id) } };
  }

  joinRoom(socketId: string, input: JoinRoomInput): ActionResult<SessionCreated> {
    const code = (input?.code ?? "").trim();
    const name = cleanName(input?.name ?? "");
    const room = this.requireRoom(code);
    if (room.players.length >= PK_MAX_PLAYERS) throw new GameError("ROOM_FULL", `房间已满，一局最多 ${PK_MAX_PLAYERS} 人`);
    if (room.phase !== "lobby") throw new GameError("GAME_STARTED", "对局已经开始，无法加入");
    if (room.players.some((player) => player.name === name)) {
      throw new GameError("NAME_TAKEN", "昵称已被占用");
    }
    const player = this.newPlayer(name, false, room.players.length);
    player.socketId = socketId;
    room.players.push(player);
    this.bind(socketId, room.code, player.token);
    this.touch(room);
    this.emit(room.code);
    return { ok: true, data: { code: room.code, token: player.token, state: this.snapshot(room, player.id) } };
  }

  rejoinRoom(socketId: string, input: { code: string; token: string }): ActionResult<SessionCreated> {
    const room = this.requireRoom((input?.code ?? "").trim());
    const player = room.players.find((item) => item.token === input.token);
    if (!player) throw new GameError("NOT_IN_ROOM", "座位信息已失效");
    if (player.socketId && player.socketId !== socketId) this.sockets.delete(player.socketId);
    player.socketId = socketId;
    player.connected = true;
    this.bind(socketId, room.code, player.token);
    this.touch(room);
    this.emit(room.code);
    return { ok: true, data: { code: room.code, token: player.token, state: this.snapshot(room, player.id) } };
  }

  leaveRoom(socketId: string): { code: string; closed: boolean } {
    const binding = this.sockets.get(socketId);
    if (!binding) throw new GameError("NOT_IN_ROOM", "你不在任何房间");
    const room = this.rooms.get(binding.code);
    this.sockets.delete(socketId);
    if (!room) return { code: binding.code, closed: true };
    const player = room.players.find((item) => item.token === binding.token);
    if (!player) return { code: room.code, closed: false };
    room.players = room.players.filter((item) => item.token !== player.token);
    this.tokens.delete(player.token);
    if (room.players.length === 0) {
      this.rooms.delete(room.code);
      return { code: room.code, closed: true };
    }
    if (player.isHost) {
      const nextHost = room.players.find((item) => item.connected) ?? room.players[0];
      if (nextHost) nextHost.isHost = true;
    }
    this.touch(room);
    this.emit(room.code);
    return { code: room.code, closed: false };
  }

  startGame(socketId: string): ActionResult {
    const room = this.requireRoomBySocket(socketId);
    this.requireHost(room, socketId);
    if (room.players.length < PK_MIN_PLAYERS) throw new GameError("NOT_ALLOWED", `至少需要 ${PK_MIN_PLAYERS} 位玩家才能开赛`);
    if (room.phase !== "lobby") throw new GameError("INVALID_PHASE", "当前不能开始对局");
    this.beginRound(room, 1);
    this.emit(room.code);
    return { ok: true, data: null };
  }

  pick(socketId: string, input: { x: number; y: number }): ActionResult<PickResult> {
    const room = this.requireRoomBySocket(socketId);
    const player = this.requirePlayer(room, socketId);
    if (room.phase !== "playing" || !room.level) throw new GameError("INVALID_PHASE", "对局不在进行中");
    const now = this.now();
    if (player.lives <= 0) throw new GameError("NOT_ALLOWED", "本回合已用完机会");
    if (player.lockedUntil > now) throw new GameError("RATE_LIMITED", "手太快了，稍等一下");
    if (now - player.lastPickAt < PICK_COOLDOWN_MS) throw new GameError("RATE_LIMITED", "点慢一点");
    player.lastPickAt = now;

    const outcome = resolvePick(room.level, room.found.map((mark) => mark.spotId), input?.x ?? -1, input?.y ?? -1);
    if (outcome.kind === "invalid") throw new GameError("VALIDATION", "无效的点击位置");

    if (outcome.kind === "found") {
      this.touch(room);
      this.emit(room.code);
      return { ok: true, data: { hit: false, spotId: outcome.spot.id, foundByMe: false, points: 0, spot: outcome.spot } };
    }

    if (outcome.kind === "miss") {
      player.lives = Math.max(0, player.lives - 1);
      player.lockedUntil = now + PK_MISS_LOCK_MS;
      if (room.players.every((item) => item.lives <= 0)) {
        this.finishRound(room, player.id);
      } else {
        this.touch(room);
      }
      this.emit(room.code);
      return { ok: true, data: { hit: false, spotId: null, foundByMe: false, points: 0, spot: null } };
    }

    player.roundScore += PK_HIT_POINTS;
    player.score += PK_HIT_POINTS;
    player.found.push(outcome.spot.id);
    room.found.push({ spotId: outcome.spot.id, playerId: player.id, name: player.name, at: now });
    this.touch(room);
    if (room.found.length >= room.level.spots.length) {
      this.finishRound(room, player.id);
    }
    this.emit(room.code);
    return {
      ok: true,
      data: { hit: true, spotId: outcome.spot.id, foundByMe: true, points: PK_HIT_POINTS, spot: outcome.spot }
    };
  }

  nextRound(socketId: string): ActionResult {
    const room = this.requireRoomBySocket(socketId);
    this.requireHost(room, socketId);
    if (room.phase === "roundResult") {
      if (room.round >= room.totalRounds) {
        this.finishMatch(room);
      } else {
        this.beginRound(room, room.round + 1);
      }
      this.emit(room.code);
      return { ok: true, data: null };
    }
    if (room.phase === "matchResult") {
      this.resetMatch(room);
      this.emit(room.code);
      return { ok: true, data: null };
    }
    throw new GameError("INVALID_PHASE", "当前不能推进对局");
  }

  restart(socketId: string): ActionResult {
    const room = this.requireRoomBySocket(socketId);
    this.requireHost(room, socketId);
    if (room.phase !== "matchResult" && room.phase !== "roundResult") {
      throw new GameError("INVALID_PHASE", "对局尚未结束");
    }
    this.resetMatch(room);
    this.emit(room.code);
    return { ok: true, data: null };
  }

  disconnect(socketId: string): string | null {
    const binding = this.sockets.get(socketId);
    this.sockets.delete(socketId);
    if (!binding) return null;
    const room = this.rooms.get(binding.code);
    if (!room) return null;
    const player = room.players.find((item) => item.token === binding.token);
    if (!player) return room.code;
    player.connected = false;
    this.touch(room);
    return room.code;
  }

  roomCodeForSocket(socketId: string): string | null {
    return this.sockets.get(socketId)?.code ?? null;
  }

  snapshotsForRoom(code: string): { socketId: string; state: RoomSnapshot }[] {
    const room = this.rooms.get(code);
    if (!room) return [];
    return room.players
      .filter((player) => player.connected && player.socketId)
      .map((player) => ({ socketId: player.socketId as string, state: this.snapshot(room, player.id) }));
  }

  tick(): void {
    const now = this.now();
    for (const room of this.rooms.values()) {
      if (room.phase === "countdown" && now >= room.countdownEndsAt) {
        room.phase = "playing";
        room.roundEndsAt = now + PK_ROUND_SECONDS * 1000;
        room.updatedAt = now;
        this.emit(room.code);
      } else if (room.phase === "playing" && now >= room.roundEndsAt) {
        this.finishRound(room, null);
        this.emit(room.code);
      }
    }
  }

  sweep(): void {
    const cutoff = this.now() - ROOM_IDLE_MS;
    for (const [code, room] of this.rooms) {
      if (room.updatedAt < cutoff) {
        for (const player of room.players) this.tokens.delete(player.token);
        this.rooms.delete(code);
      }
    }
  }

  private newPlayer(name: string, isHost: boolean, index: number): Player {
    return {
      id: randomBytes(6).toString("hex"),
      token: randomBytes(18).toString("hex"),
      name,
      avatar: index % AVATAR_PRESETS.length,
      socketId: null,
      connected: true,
      isHost,
      score: 0,
      roundScore: 0,
      found: [],
      lives: PK_LIVES,
      lockedUntil: 0,
      lastPickAt: 0
    };
  }

  private uniqueCode(): string {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      if (!this.rooms.has(code)) return code;
    }
    throw new GameError("SERVER_ERROR", "暂时无法创建房间，请重试");
  }

  private bind(socketId: string, code: string, token: string): void {
    this.sockets.set(socketId, { code, token });
    this.tokens.set(token, code);
  }

  private requireRoom(code: string): Room {
    const room = this.rooms.get(code);
    if (!room) throw new GameError("ROOM_NOT_FOUND", "房间不存在或已解散");
    return room;
  }

  private requireRoomBySocket(socketId: string): Room {
    const binding = this.sockets.get(socketId);
    if (!binding) throw new GameError("NOT_IN_ROOM", "你不在任何房间");
    return this.requireRoom(binding.code);
  }

  private requirePlayer(room: Room, socketId: string): Player {
    const binding = this.sockets.get(socketId);
    const player = room.players.find((item) => item.token === binding?.token);
    if (!player) throw new GameError("NOT_IN_ROOM", "你不在这个房间");
    return player;
  }

  private requireHost(room: Room, socketId: string): void {
    const player = this.requirePlayer(room, socketId);
    if (!player.isHost) throw new GameError("NOT_HOST", "只有房主可以操作");
  }

  private beginRound(room: Room, round: number): void {
    const now = this.now();
    // 每开一局（第 1 轮）重掷随机盐：场景与差异组合都换一套
    if (round === 1) room.salt = randomBytes(4).readUInt32BE(0);
    room.round = round;
    room.level = buildRoundLevel(round, pkTargetSpots(room.players.length), room.salt);
    room.found = [];
    room.roundWinnerId = null;
    for (const player of room.players) {
      player.roundScore = 0;
      player.found = [];
      player.lives = PK_LIVES;
      player.lockedUntil = 0;
    }
    room.phase = "countdown";
    room.countdownEndsAt = now + PK_COUNTDOWN_MS;
    room.roundEndsAt = 0;
    room.updatedAt = now;
  }

  private finishRound(room: Room, lastHitBy: string | null): void {
    if (room.phase !== "playing") return;
    const winnerId = decideRoundWinner(
      room.players.map((player) => ({ playerId: player.id, roundScore: player.roundScore })),
      lastHitBy
    );
    if (winnerId) {
      const winner = room.players.find((player) => player.id === winnerId);
      if (winner) winner.score += 150;
    }
    const winner = room.players.find((player) => player.id === winnerId) ?? null;
    room.roundWinnerId = winner?.id ?? null;
    if (winner) room.roundWinners.push({ round: room.round, playerId: winner.id, name: winner.name });
    room.phase = "roundResult";
    room.updatedAt = this.now();
  }

  private finishMatch(room: Room): void {
    const sorted = room.players.slice().sort((a, b) => b.score - a.score);
    const top = sorted[0];
    const second = sorted[1];
    room.matchWinnerId = top && (!second || top.score > second.score) ? top.id : null;
    room.phase = "matchResult";
    room.updatedAt = this.now();
  }

  private resetMatch(room: Room): void {
    room.phase = "lobby";
    room.round = 0;
    room.level = null;
    room.found = [];
    room.roundWinners = [];
    room.roundWinnerId = null;
    room.matchWinnerId = null;
    room.countdownEndsAt = 0;
    room.roundEndsAt = 0;
    for (const player of room.players) {
      player.score = 0;
      player.roundScore = 0;
      player.found = [];
      player.lives = PK_LIVES;
      player.lockedUntil = 0;
    }
    room.updatedAt = this.now();
  }

  private touch(room: Room): void {
    room.updatedAt = this.now();
  }

  private emit(code: string): void {
    this.onRoomUpdate?.(code);
  }

  private snapshot(room: Room, playerId: string): RoomSnapshot {
    const me = room.players.find((player) => player.id === playerId);
    const view: RoomView = {
      code: room.code,
      phase: room.phase,
      hostId: room.players.find((player) => player.isHost)?.id ?? "",
      players: room.players.map((player) => ({
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        isHost: player.isHost,
        connected: player.connected,
        score: player.score,
        foundCount: player.found.length,
        lives: player.lives,
        lockedUntil: player.lockedUntil,
        roundScore: player.roundScore
      })),
      round: room.level
        ? {
            round: room.round,
            totalRounds: room.totalRounds,
            level: room.level,
            endsAt: room.roundEndsAt,
            found: room.found,
            roundWinnerId: room.roundWinnerId,
            roundWinnerName: room.players.find((player) => player.id === room.roundWinnerId)?.name ?? null
          }
        : null,
      roundWinners: room.roundWinners.slice(),
      matchWinnerId: room.matchWinnerId,
      matchWinnerName: room.players.find((player) => player.id === room.matchWinnerId)?.name ?? null,
      countdownEndsAt: room.countdownEndsAt,
      serverNow: this.now(),
      createdAt: room.createdAt
    };
    return { room: view, you: { id: playerId, lockedUntil: me?.lockedUntil ?? 0 } };
  }
}