// AI生成
import { fileURLToPath, URL } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

const proxyTarget = process.env.VITE_PROXY_TARGET?.trim() || "http://127.0.0.1:3001";
const authTarget = process.env.VITE_AUTH_TARGET?.trim() || "http://127.0.0.1:8787";

export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [vue()],
  resolve: {
    // 共享登录组件通过 file: 软链引入，强制复用宿主的 vue/pinia 实例
    dedupe: ["vue", "pinia"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: {
    port: Number(process.env.VITE_PORT ?? 5173),
    host: "0.0.0.0",
    proxy: {
      // 统一登录接口指向主站（线上由 Nginx 把 /api/auth 反代到主站）
      "/api/auth": {
        target: authTarget,
        changeOrigin: true
      },
      "/api": {
        target: proxyTarget,
        changeOrigin: true
      },
      "/socket.io": {
        target: proxyTarget,
        changeOrigin: true,
        ws: true
      }
    }
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    chunkSizeWarningLimit: 900
  }
});