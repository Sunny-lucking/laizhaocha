// AI生成
import { existsSync } from "node:fs";
import { createServer as createHttpServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import type { Socket } from "socket.io";
import type { ActionResult, ClientToServerEvents, ServerToClientEvents } from "@spot/shared";
import { verifySharedUser, type SharedUser } from "@peigexing/auth-kit/server";
import { GameError, RoomManager } from "./room-manager.js";

const here = dirname(fileURLToPath(import.meta.url));
const clientDist = resolve(here, "../../client/dist");

type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export interface GameServer {
  app: express.Express;
  httpServer: ReturnType<typeof createHttpServer>;
  io: Server<ClientToServerEvents, ServerToClientEvents>;
  manager: RoomManager;
  close: () => Promise<void>;
}

export function createGameServer(): GameServer {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.use(cors({ origin: true, credentials: true }));

  const httpServer = createHttpServer(app);
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: { origin: true, credentials: true },
    path: process.env.SOCKET_PATH?.trim() || "/socket.io",
    serveClient: false,
    pingInterval: 20_000,
    pingTimeout: 20_000,
    maxHttpBufferSize: 32 * 1024
  });

  let manager: RoomManager | null = null;
  const broadcast = (code: string): void => {
    if (!manager) return;
    for (const entry of manager.snapshotsForRoom(code)) {
      io.to(entry.socketId).emit("room:state", entry.state);
    }
  };
  manager = new RoomManager({ onRoomUpdate: broadcast });
  const roomManager = manager;

  const run = <T>(
    ack: (result: ActionResult<T>) => void,
    action: () => ActionResult<T>
  ): void => {
    try {
      ack(action());
    } catch (error) {
      if (error instanceof GameError) {
        ack({ ok: false, error: { code: error.code, message: error.message } });
        return;
      }
      console.error("[socket] unexpected error", error);
      ack({ ok: false, error: { code: "SERVER_ERROR", message: "服务器开小差了，请重试" } });
    }
  };

  const socketUser = (socket: GameSocket): SharedUser | null =>
    (socket.data as { user?: SharedUser | null }).user ?? null;

  const withUserName = <T extends { name?: string }>(input: T, user: SharedUser | null): T => {
    const raw = typeof input?.name === "string" ? input.name.trim() : "";
    if (raw || !user?.name) return input;
    return { ...input, name: user.name };
  };

  // 握手时验一次共享登录态：已登录挂 socket.data.user，游客照常连接
  io.use(async (socket, next) => {
    const user = await verifySharedUser(socket.request);
    (socket.data as { user?: SharedUser | null }).user = user;
    next();
  });

  io.on("connection", (socket: GameSocket) => {
    socket.on("room:create", (input, ack) => {
      const user = socketUser(socket);
      run(ack, () => roomManager.createRoom(socket.id, withUserName(input, user)));
    });

    socket.on("room:join", (input, ack) => {
      const user = socketUser(socket);
      run(ack, () => roomManager.joinRoom(socket.id, withUserName(input, user)));
    });

    socket.on("room:rejoin", (input, ack) => {
      run(ack, () => roomManager.rejoinRoom(socket.id, input));
    });

    socket.on("room:leave", (ack) => {
      try {
        const { code, closed } = roomManager.leaveRoom(socket.id);
        ack({ ok: true, data: null });
        if (!closed) broadcast(code);
      } catch (error) {
        if (error instanceof GameError) {
          ack({ ok: false, error: { code: error.code, message: error.message } });
        } else {
          ack({ ok: false, error: { code: "SERVER_ERROR", message: "离开房间失败" } });
        }
      }
    });

    socket.on("game:start", (ack) => {
      run(ack, () => roomManager.startGame(socket.id));
    });

    socket.on("game:pick", (input, ack) => {
      run(ack, () => roomManager.pick(socket.id, input));
    });

    socket.on("game:next-round", (ack) => {
      run(ack, () => roomManager.nextRound(socket.id));
    });

    socket.on("game:restart", (ack) => {
      run(ack, () => roomManager.restart(socket.id));
    });

    socket.on("disconnect", () => {
      const code = roomManager.disconnect(socket.id);
      if (code) broadcast(code);
    });
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, name: "spot-the-difference", now: Date.now() });
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ ok: false, error: "Not found" });
  });

  if (existsSync(join(clientDist, "index.html"))) {
    app.use(
      express.static(clientDist, {
        index: false,
        maxAge: "1h",
        setHeaders: (_res, filePath) => {
          if (filePath.endsWith("index.html")) _res.setHeader("Cache-Control", "no-cache");
        }
      })
    );
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/socket.io")) return next();
      res.sendFile(join(clientDist, "index.html"), (error) => {
        if (error) next(error);
      });
    });
  } else {
    app.get("/", (_req, res) => {
      res
        .status(200)
        .type("text/plain")
        .send("来找茬 API 正在运行。开发模式请访问 Vite（默认 http://localhost:5173）。");
    });
  }

  const ticker = setInterval(() => roomManager.tick(), 250);
  ticker.unref();
  const sweeper = setInterval(() => roomManager.sweep(), 30 * 60 * 1000);
  sweeper.unref();

  const close = async (): Promise<void> => {
    clearInterval(ticker);
    clearInterval(sweeper);
    await new Promise<void>((resolveClose) => {
      io.close(() => resolveClose());
    });
  };

  return { app, httpServer, io, manager: roomManager, close };
}