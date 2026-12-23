// AI生成
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import type { ActionResult, ClientToServerEvents, ServerToClientEvents } from "@spot/shared";

const endpoint = (import.meta.env.VITE_SOCKET_URL as string | undefined)?.trim();
// 部署在子路径（如 /spot/）时，Socket.IO 走同源的 /spot/socket.io，由 Nginx 反代到后端
const socketPath = (import.meta.env.VITE_SOCKET_PATH as string | undefined)?.trim() || "/socket.io";

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(endpoint || undefined, {
  path: socketPath,
  transports: ["websocket", "polling"],
  reconnectionDelay: 600,
  reconnectionDelayMax: 3000
});

/** 以 Promise 形式发起一次带 ack 的 Socket 请求。 */
export function sendAction<T>(event: string, payload?: unknown): Promise<ActionResult<T>> {
  return new Promise((resolve) => {
    const emitter = socket as unknown as {
      emit: (name: string, ...args: unknown[]) => void;
    };
    if (payload === undefined) {
      emitter.emit(event, resolve);
    } else {
      emitter.emit(event, payload, resolve);
    }
  });
}