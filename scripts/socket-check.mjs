// AI生成
import { io } from "socket.io-client";

const URL = process.env.SPOT_SERVER ?? "http://127.0.0.1:3002";
const a = io(URL, { transports: ["websocket"] });
const b = io(URL, { transports: ["websocket"] });

function wire(socket, label) {
  socket.on("connect", () => console.log(label, "connected", socket.id));
  socket.on("connect_error", (error) => console.log(label, "connect_error", error.message));
  socket.on("room:state", (state) =>
    console.log(label, "state", state.room.phase, "players", state.room.players.length, "score", state.room.players.map((p) => p.score))
  );
}

wire(a, "A");
wire(b, "B");

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

await wait(500);
const created = await new Promise((resolve) => a.emit("room:create", { name: "A" }, resolve));
console.log("create", created.ok, created.ok ? created.data.code : created.error);
const code = created.ok ? created.data.code : "";

const joined = await new Promise((resolve) => b.emit("room:join", { code, name: "B" }, resolve));
console.log("join", joined.ok, joined.ok ? joined.data.code : joined.error);

await wait(400);
const start = await new Promise((resolve) => a.emit("game:start", resolve));
console.log("start", start.ok, start.ok ? "" : start.error);

await wait(3800);
console.log("now playing window check");

const pick = await new Promise((resolve) => a.emit("game:pick", { x: 171, y: 191 }, resolve));
console.log("pick", JSON.stringify(pick));

await wait(2500);
process.exit(0);