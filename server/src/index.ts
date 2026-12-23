// AI生成
import { networkInterfaces } from "node:os";
import { createGameServer } from "./server.js";

const port = Number(process.env.PORT ?? 3001);
const { httpServer, manager, close } = createGameServer();

function lanAddress(): string | null {
  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (address.family === "IPv4" && !address.internal) return address.address;
    }
  }
  return null;
}

httpServer.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`[server] 端口 ${port} 已被占用，请设置 PORT 环境变量或关闭占用进程。`);
  } else {
    console.error("[server] 启动失败", error);
  }
  process.exit(1);
});

httpServer.listen(port, "0.0.0.0", () => {
  const lan = lanAddress();
  console.log("\n  来找茬 · SPOT IT 服务已启动");
  console.log(`  → 本机   http://localhost:${port}`);
  if (lan) console.log(`  → 局域网 http://${lan}:${port}`);
  console.log(`  → 房间   ${manager ? "内存模式，重启后清空" : "未初始化"}\n`);
});

let shuttingDown = false;
async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n[server] 收到 ${signal}，正在关闭…`);
  const force = setTimeout(() => process.exit(1), 5000);
  force.unref();
  try {
    await close();
    process.exit(0);
  } catch (error) {
    console.error("[server] 关闭失败", error);
    process.exit(1);
  }
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));