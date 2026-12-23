// AI生成
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { PK_MAX_PLAYERS } from "@spot/shared";
import type { ActionResult, RoomSnapshot, SessionCreated } from "@spot/shared";
import { sendAction, socket } from "@/lib/socket";

const SESSION_KEY = "spot:pk:session";

interface PkSession {
  code: string;
  token: string;
  name: string;
}

function readSession(): PkSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PkSession;
    if (!parsed?.code || !parsed?.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const usePkStore = defineStore("pk", () => {
  const state = ref<RoomSnapshot | null>(null);
  const session = ref<PkSession | null>(readSession());
  const busy = ref(false);
  const connected = ref(socket.connected);

  const room = computed(() => state.value?.room ?? null);
  const me = computed(() => {
    if (!state.value) return null;
    return state.value.room.players.find((player) => player.id === state.value?.you.id) ?? null;
  });
  const opponent = computed(() => {
    if (!state.value) return null;
    return state.value.room.players.find((player) => player.id !== state.value?.you.id) ?? null;
  });
  const isHost = computed(() => me.value?.isHost ?? false);
  const isFull = computed(() => (state.value?.room.players.length ?? 0) >= PK_MAX_PLAYERS);

  function saveSession(next: PkSession | null): void {
    session.value = next;
    try {
      if (next) sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }

  function adopt(result: ActionResult<SessionCreated>): ActionResult<SessionCreated> {
    if (result.ok) {
      state.value = result.data.state;
      saveSession({ code: result.data.code, token: result.data.token, name: result.data.state.room.players.find((p) => p.id === result.data.state.you.id)?.name ?? "" });
    }
    return result;
  }

  async function createRoom(name: string): Promise<ActionResult<SessionCreated>> {
    busy.value = true;
    const result = await sendAction<SessionCreated>("room:create", { name });
    busy.value = false;
    return adopt(result);
  }

  async function joinRoom(code: string, name: string): Promise<ActionResult<SessionCreated>> {
    busy.value = true;
    const result = await sendAction<SessionCreated>("room:join", { code, name });
    busy.value = false;
    return adopt(result);
  }

  async function rejoin(): Promise<boolean> {
    const current = session.value;
    if (!current) return false;
    const result = await sendAction<SessionCreated>("room:rejoin", { code: current.code, token: current.token });
    if (result.ok) {
      state.value = result.data.state;
      return true;
    }
    saveSession(null);
    state.value = null;
    return false;
  }

  async function leave(): Promise<void> {
    await sendAction("room:leave");
    state.value = null;
    saveSession(null);
  }

  async function start(): Promise<void> {
    busy.value = true;
    await sendAction("game:start");
    busy.value = false;
  }

  async function pick(x: number, y: number) {
    return sendAction<import("@spot/shared").PickResult>("game:pick", { x, y });
  }

  async function nextRound(): Promise<void> {
    busy.value = true;
    await sendAction("game:next-round");
    busy.value = false;
  }

  async function restart(): Promise<void> {
    busy.value = true;
    await sendAction("game:restart");
    busy.value = false;
  }

  socket.on("connect", () => {
    connected.value = true;
    if (session.value) void rejoin();
  });
  socket.on("disconnect", () => {
    connected.value = false;
  });
  socket.on("room:state", (snapshot) => {
    state.value = snapshot;
  });
  socket.on("room:closed", () => {
    state.value = null;
    saveSession(null);
  });

  return {
    state,
    session,
    busy,
    connected,
    room,
    me,
    opponent,
    isHost,
    isFull,
    createRoom,
    joinRoom,
    rejoin,
    leave,
    start,
    pick,
    nextRound,
    restart
  };
});