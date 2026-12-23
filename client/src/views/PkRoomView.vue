<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Check, Copy, Crown, DoorOpen, Loader2, LogOut, RotateCcw, Swords, Timer, Trophy, UserPlus, Users } from "@lucide/vue";
import {
  AVATAR_PRESETS,
  PK_LIVES,
  PK_MARK_COLORS,
  PK_MAX_PLAYERS,
  PK_MIN_PLAYERS,
  PK_ROUNDS,
  PK_ROUND_SECONDS,
  pkTargetSpots
} from "@spot/shared";
import type { RoomPlayerView } from "@spot/shared";
import SceneBoard from "@/components/SceneBoard.vue";
import TopBar from "@/components/TopBar.vue";
import { copyText } from "@/lib/clipboard";
import { useAudioStore } from "@/stores/audio";
import { usePkStore } from "@/stores/pk";
import { useUiStore } from "@/stores/ui";

const route = useRoute();
const router = useRouter();
const pk = usePkStore();
const ui = useUiStore();
const audio = useAudioStore();

const code = computed(() => String(route.params.code ?? ""));
const room = computed(() => pk.room);
const me = computed(() => pk.me);
const players = computed<RoomPlayerView[]>(() => room.value?.players ?? []);
const nowTick = ref(Date.now());
const receivedAt = ref(Date.now());
const wrong = ref<{ x: number; y: number; id: number } | null>(null);
const picking = ref(false);
const copied = ref(false);

let ticker: number | null = null;
let wrongTimer: number | null = null;
let receivedSkew = 0;
let lastTickSecond = -1;

/** 每个玩家的标记色，按入座顺序取 PK_MARK_COLORS。 */
const markColors = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {};
  players.value.forEach((player, index) => {
    map[player.id] = PK_MARK_COLORS[index % PK_MARK_COLORS.length] ?? PK_MARK_COLORS[0];
  });
  return map;
});

/** 大厅里补足到 4 席的空位数量。 */
const emptySeats = computed(() => Math.max(0, PK_MAX_PLAYERS - players.value.length));
/** 够 2 人即可开局；isFull 只用于展示「已满员」。 */
const canStart = computed(() => players.value.length >= PK_MIN_PLAYERS);
/** 本回合差异数：优先取服务端关卡，大厅阶段按人数预估。 */
const targetSpots = computed(() => {
  const current = room.value;
  if (current?.round) return current.round.level.spots.length;
  return pkTargetSpots(players.value.length);
});
/** 总分排行（结算与回合总分共用）。 */
const ranking = computed(() =>
  [...players.value].sort((a, b) => b.score - a.score || b.foundCount - a.foundCount)
);
const isDraw = computed(() => room.value !== null && room.value.matchWinnerId === null);

const matchTitle = computed(() => {
  const current = room.value;
  if (!current) return "";
  if (current.matchWinnerId === null) return "平局收场";
  if (current.matchWinnerId === me.value?.id) return "你赢了";
  return `${current.matchWinnerName ?? "对手"} 获胜`;
});

const matchSub = computed(() => {
  const current = room.value;
  if (!current) return "";
  if (current.matchWinnerId === null) return "分数咬得太紧，再来一局分胜负";
  if (current.matchWinnerId === me.value?.id) return "眼力和手速都在线";
  return "再来一局，把分差扳回来";
});

watch(
  () => pk.state,
  () => {
    if (pk.room) {
      receivedSkew = pk.room.serverNow - Date.now();
      receivedAt.value = Date.now();
    }
  }
);

function serverNow(): number {
  return Date.now() + receivedSkew;
}

const remaining = computed(() => {
  void nowTick.value;
  const current = room.value;
  if (!current || current.phase !== "playing" || !current.round) return 0;
  return Math.max(0, current.round.endsAt - serverNow());
});

const countdown = computed(() => {
  void nowTick.value;
  const current = room.value;
  if (!current || current.phase !== "countdown" || !current.countdownEndsAt) return 0;
  return Math.max(0, Math.ceil((current.countdownEndsAt - serverNow()) / 1000));
});

const roundLabel = computed(() => {
  const current = room.value;
  if (!current?.round) return "";
  return `回合 ${current.round.round} / ${current.round.totalRounds}`;
});

const myLocked = computed(() => {
  void nowTick.value;
  return Boolean(me.value && me.value.lockedUntil > serverNow());
});

const lockSeconds = computed(() => {
  void nowTick.value;
  if (!me.value) return 0;
  return Math.max(0, Math.ceil((me.value.lockedUntil - serverNow()) / 100));
});

function avatarOf(player: RoomPlayerView) {
  return AVATAR_PRESETS[player.avatar % AVATAR_PRESETS.length] ?? AVATAR_PRESETS[0];
}

function initial(name: string): string {
  return name.trim().slice(0, 1).toUpperCase();
}

function markColor(playerId: string): string {
  return markColors.value[playerId] ?? PK_MARK_COLORS[0];
}

function seconds(ms: number): string {
  return (ms / 1000).toFixed(1);
}

async function copyCode(): Promise<void> {
  const ok = await copyText(code.value);
  copied.value = ok;
  ui.toast(ok ? "房间码已复制" : "复制失败，请手动记下", ok ? "lime" : "cream", 1600);
  window.setTimeout(() => {
    copied.value = false;
  }, 1800);
}

const basePath = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const inviteUrl = computed(() => `${window.location.origin}${basePath}pk?code=${code.value}`);

async function invite(): Promise<void> {
  const ok = await copyText(inviteUrl.value);
  ui.toast(ok ? "邀请链接已复制，发给朋友即可" : "请手动复制邀请链接", ok ? "lime" : "cream", 2200);
}

async function start(): Promise<void> {
  await pk.start();
}

async function next(): Promise<void> {
  await pk.nextRound();
}

async function rematch(): Promise<void> {
  await pk.restart();
}

async function leave(): Promise<void> {
  await pk.leave();
  void router.push("/pk");
}

async function handlePick(point: { x: number; y: number }): Promise<void> {
  const current = room.value;
  if (!current || current.phase !== "playing" || picking.value) return;
  if (myLocked.value) {
    ui.toast(`锁定中，${lockSeconds.value.toFixed(1)} 秒后可再点`, "cream", 1000);
    return;
  }
  picking.value = true;
  const result = await pk.pick(point.x, point.y);
  picking.value = false;
  if (!result.ok) {
    ui.toast(result.error.message, "coral", 1400);
    return;
  }
  if (result.data.hit) {
    if (navigator.vibrate) navigator.vibrate(20);
    audio.playSfx("hit");
    ui.toast("+100 分", "lime", 900);
    return;
  }
  if (result.data.spotId) {
    audio.playSfx("click");
    ui.toast("这处已经被找到了", "cream", 1100);
    return;
  }
  wrong.value = { ...point, id: Date.now() };
  if (wrongTimer !== null) window.clearTimeout(wrongTimer);
  wrongTimer = window.setTimeout(() => {
    wrong.value = null;
  }, 620);
  if (navigator.vibrate) navigator.vibrate(45);
  audio.playSfx("miss");
  ui.toast("点错了，扣一条命", "coral", 1200);
}

onMounted(async () => {
  ticker = window.setInterval(() => {
    nowTick.value = Date.now();
  }, 100);
  if (!pk.state || pk.room?.code !== code.value) {
    if (pk.session?.code === code.value) {
      const ok = await pk.rejoin();
      if (!ok) {
        ui.toast("房间不存在或已解散", "coral", 2000);
        void router.replace("/pk");
      }
    } else {
      ui.toast("请先从入口加入房间", "cream", 1800);
      void router.replace("/pk");
    }
  }
});

watch(
  () => pk.state,
  (value) => {
    if (!value) {
      ui.toast("房间已关闭", "cream", 1800);
      void router.replace("/pk");
    }
  }
);

// 音效：倒计时、开始、回合结算与总结算
watch(
  () => [room.value?.phase, countdown.value] as const,
  ([phase, count], previous) => {
    if (!previous) return;
    const [previousPhase, previousCount] = previous;
    if (phase === "countdown" && count > 0 && count !== previousCount) {
      audio.playSfx("beep");
    }
    if (phase === "playing" && previousPhase === "countdown") {
      lastTickSecond = -1;
      audio.playSfx("go");
    }
    if (phase === "roundResult" && previousPhase === "playing") {
      const won = Boolean(room.value?.round) && room.value?.round?.roundWinnerId === me.value?.id;
      audio.playSfx(won ? "round-win" : "round-lose");
    }
    if (phase === "matchResult" && previousPhase === "roundResult") {
      const win = room.value?.matchWinnerId != null && room.value.matchWinnerId === me.value?.id;
      audio.playSfx(win ? "win" : "lose");
    }
  }
);

// 最后 10 秒的倒计时滴答
watch(remaining, (value) => {
  if (room.value?.phase !== "playing") {
    lastTickSecond = -1;
    return;
  }
  if (value <= 10000 && value > 0) {
    const sec = Math.ceil(value / 1000);
    if (sec !== lastTickSecond) {
      lastTickSecond = sec;
      audio.playSfx("tick");
    }
  }
});

onBeforeUnmount(() => {
  if (ticker !== null) window.clearInterval(ticker);
  if (wrongTimer !== null) window.clearTimeout(wrongTimer);
  if (pk.room) void pk.leave();
});
</script>

<template>
  <main v-if="room" class="room">
    <TopBar :title="`房间 ${room.code}`" @back="leave">
      <template #actions>
        <button class="btn btn--sm btn--coral invite-top" type="button" @click="invite">
          <UserPlus :size="14" :stroke-width="2.2" />
          邀请
        </button>
      </template>
    </TopBar>

    <!-- 大厅 -->
    <section v-if="room.phase === 'lobby'" class="lobby">
      <p class="kicker">WAITING ROOM</p>
      <h1 class="lobby__title">等朋友<br />陆续入座</h1>

      <div class="code-card">
        <span class="code-card__label">房间码</span>
        <b class="code-card__code">{{ room.code }}</b>
        <button class="btn btn--sm btn--cream" type="button" @click="copyCode">
          <Check v-if="copied" :size="14" />
          <Copy v-else :size="14" />
          {{ copied ? "已复制" : "复制代码" }}
        </button>
        <p>朋友在「多人 PK → 加入房间」输入这 4 位数字，2–4 人同场。</p>
      </div>

      <div class="seats">
        <div
          v-for="(player, index) in players"
          :key="player.id"
          class="seat"
          :class="{ 'seat--me': player.id === me?.id }"
        >
          <span class="seat__mark" :style="{ background: markColor(player.id) }" />
          <span class="seat__avatar" :style="{ background: avatarOf(player).bg, color: avatarOf(player).fg }">
            {{ initial(player.name) }}
          </span>
          <span class="seat__body">
            <b>
              <span class="seat__name">{{ player.name }}</span>
              <em v-if="player.id === me?.id">你</em>
              <Crown v-if="player.isHost" :size="12" />
            </b>
            <span>{{ player.isHost ? "房主" : `玩家 ${index + 1}` }} · {{ player.connected ? "已就绪" : "已离线" }}</span>
          </span>
          <span class="seat__tag" :class="{ 'is-ready': player.connected }">{{ player.connected ? "在线" : "离线" }}</span>
        </div>
        <div v-for="n in emptySeats" :key="`empty-${n}`" class="seat seat--empty">
          <span class="seat__mark seat__mark--ghost" />
          <span class="seat__avatar seat__avatar--ghost"><Users :size="20" :stroke-width="1.7" /></span>
          <span class="seat__body"><b>等待对手</b><span>把房间码发给朋友</span></span>
          <Loader2 :size="16" class="spin muted" />
        </div>
      </div>

      <div class="lobby__foot">
        <button
          v-if="pk.isHost"
          class="btn btn--coral btn--lg btn--block"
          type="button"
          :disabled="!canStart"
          @click="start"
        >
          <Swords :size="18" />
          {{ canStart ? "开始对局" : `等待玩家加入（至少 ${PK_MIN_PLAYERS} 人）` }}
        </button>
        <div v-else class="wait-card">
          <Loader2 :size="16" class="spin" /> 等待房主开始对局
        </div>
        <p class="lobby__seat">
          <span>{{ players.length }}/{{ PK_MAX_PLAYERS }} 人在座</span>
          <span class="lobby__seat-sep">·</span>
          <span :class="{ 'is-full': pk.isFull }">
            {{ pk.isFull ? "已满员" : `还能再进 ${PK_MAX_PLAYERS - players.length} 人` }}
          </span>
        </p>
        <p class="lobby__rule">
          3 回合 · 每回合 {{ PK_ROUND_SECONDS }} 秒 · 5–7 处不同（按人数） · 每人 {{ PK_LIVES }} 条命
        </p>
      </div>
    </section>

    <!-- 倒计时 -->
    <section v-else-if="room.phase === 'countdown' && room.round" class="countdown">
      <p class="kicker">{{ roundLabel }}</p>
      <div class="countdown__num">{{ countdown }}</div>
      <h2 class="countdown__title">准备好了吗</h2>
      <p class="countdown__sub">第 {{ room.round.round }} 回合 · {{ targetSpots }} 处不同等你找</p>
      <div class="countdown__meta">
        <span><Timer :size="13" /> {{ PK_ROUND_SECONDS }} 秒</span>
        <span><Swords :size="13" /> {{ players.length }} 人抢分</span>
      </div>
    </section>

    <!-- 对局 -->
    <template v-else-if="room.phase === 'playing' && room.round">
      <section class="scoreboard">
        <div class="scoreboard__head">
          <span class="scoreboard__vs">VS</span>
          <span class="scoreboard__count">{{ players.length }} 人同场抢分</span>
        </div>
        <div class="scoreboard__grid">
          <div
            v-for="player in players"
            :key="player.id"
            class="pcell"
            :class="{ 'pcell--me': player.id === me?.id }"
          >
            <span class="pcell__mark" :style="{ background: markColor(player.id) }" />
            <span class="pcell__avatar" :style="{ background: avatarOf(player).bg, color: avatarOf(player).fg }">
              {{ initial(player.name) }}
            </span>
            <span class="pcell__body">
              <b>{{ player.name }}<em v-if="player.id === me?.id">你</em></b>
              <span class="pcell__lives">
                <i v-for="n in PK_LIVES" :key="n" :class="{ 'is-off': n > player.lives }" />
              </span>
            </span>
            <span class="pcell__score">{{ player.score }}</span>
          </div>
        </div>
      </section>

      <section class="rack">
        <span class="rack__round">{{ roundLabel }}</span>
        <span class="rack__timer" :class="{ 'is-low': remaining <= 15000 }">
          <Timer :size="14" :stroke-width="2.2" /> {{ seconds(remaining) }}
        </span>
        <span class="rack__found">
          <i v-for="n in targetSpots" :key="n" :class="{ 'is-on': n <= room.round.found.length }" />
          <b>{{ room.round.found.length }}/{{ targetSpots }}</b>
        </span>
      </section>

      <SceneBoard
        :level="room.round.level"
        :found="room.round.found"
        :my-id="me?.id ?? ''"
        :active="!myLocked"
        :wrong="wrong"
        :player-colors="markColors"
        @pick="handlePick"
      />

      <footer class="play-bar">
        <span v-if="myLocked" class="play-bar__lock">锁定中 {{ (lockSeconds / 10).toFixed(1) }}s</span>
        <span v-else class="play-bar__hint">点中一处不同即可得分，点错扣命</span>
        <span class="play-bar__round">本回合 {{ me?.roundScore ?? 0 }} 分</span>
      </footer>
    </template>

    <!-- 回合结算 -->
    <section v-else-if="room.phase === 'roundResult' && room.round" class="interlude">
      <div class="interlude__badge"><Trophy :size="24" :stroke-width="1.8" /></div>
      <p class="eyebrow">ROUND {{ room.round.round }} COMPLETE</p>
      <h2 class="interlude__title">
        {{ room.round.roundWinnerName ? `${room.round.roundWinnerName} 拿下本回合` : "本回合平局" }}
      </h2>
      <p class="interlude__sub">回合得分最高者额外 +150 分</p>

      <div class="tally">
        <div
          v-for="player in players"
          :key="player.id"
          class="tally__row"
          :class="{ 'is-win': player.id === room.round.roundWinnerId }"
        >
          <span class="tally__mark" :style="{ background: markColor(player.id) }" />
          <span class="tally__name">{{ player.name }}<em v-if="player.id === me?.id">你</em></span>
          <span class="tally__found">找到 {{ player.foundCount }} 处</span>
          <b class="tally__score">+{{ player.roundScore }}</b>
        </div>
      </div>

      <div class="interlude__total">
        <span class="interlude__total-label">当前总分</span>
        <div class="totals">
          <span
            v-for="player in ranking"
            :key="player.id"
            class="totals__item"
            :class="{ 'is-me': player.id === me?.id }"
          >
            <i :style="{ background: markColor(player.id) }" />
            <em>{{ player.name }}</em>
            <b>{{ player.score }}</b>
          </span>
        </div>
      </div>

      <button
        v-if="pk.isHost"
        class="btn btn--coral btn--block"
        type="button"
        @click="next"
      >
        {{ room.round.round >= PK_ROUNDS ? "查看最终结果" : "进入下一回合" }}
      </button>
      <div v-else class="wait-card"><Loader2 :size="15" class="spin" /> 等待房主推进</div>
    </section>

    <!-- 总结算 -->
    <section v-else-if="room.phase === 'matchResult'" class="match">
      <p class="eyebrow">MATCH RESULT</p>
      <h2 class="match__title">{{ matchTitle }}</h2>
      <p class="match__sub">{{ matchSub }}</p>

      <div class="rank">
        <div
          v-for="(player, index) in ranking"
          :key="player.id"
          class="rank__row"
          :class="{ 'is-top': index === 0 && !isDraw, 'is-me': player.id === me?.id }"
        >
          <span class="rank__no">{{ index + 1 }}</span>
          <span class="rank__mark" :style="{ background: markColor(player.id) }" />
          <span class="rank__avatar" :style="{ background: avatarOf(player).bg, color: avatarOf(player).fg }">
            {{ initial(player.name) }}
          </span>
          <span class="rank__name">{{ player.name }}<em v-if="player.id === me?.id">你</em></span>
          <span v-if="index === 0 && !isDraw" class="rank__crown">冠军</span>
          <b class="rank__score">{{ player.score }}</b>
        </div>
      </div>

      <div class="match__rounds">
        <div v-for="item in room.roundWinners" :key="item.round" class="match__round">
          <span>R{{ item.round }}</span>
          <b>{{ item.name }}</b>
        </div>
        <div v-if="room.roundWinners.length === 0" class="match__round is-empty">三回合均无得分</div>
      </div>

      <div class="match__actions">
        <button v-if="pk.isHost" class="btn btn--coral btn--block" type="button" @click="rematch">
          <RotateCcw :size="16" /> 再来一局
        </button>
        <div v-else class="wait-card"><Loader2 :size="15" class="spin" /> 等待房主再开一局</div>
        <button class="btn btn--cream btn--block" type="button" @click="leave">
          <DoorOpen :size="15" /> 离开房间
        </button>
      </div>
    </section>

    <p class="room__foot">
      <span class="room__dot" :class="{ 'is-on': pk.connected }" />
      {{ pk.connected ? "实时同步中" : "正在重连…" }}
      <span class="room__sep">·</span>
      房间 {{ room.code }}
      <span class="room__sep">·</span>
      <button class="room__leave" type="button" @click="leave">
        <LogOut :size="11" :stroke-width="2.2" />
        离开房间
      </button>
    </p>
  </main>
</template>

<style scoped>
.room {
  min-height: 100dvh;
  padding: 0 16px calc(14px + var(--safe-bottom));
}

.kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* 大厅 */
.lobby {
  padding-top: 14px;
}

.lobby__title {
  margin-top: 8px;
  font-size: clamp(30px, 9vw, 40px);
  font-weight: 900;
  line-height: 1.12;
  letter-spacing: -0.04em;
}

.code-card {
  margin-top: 16px;
  padding: 18px;
  text-align: center;
  background:
    radial-gradient(circle at 86% 8%, rgba(255, 43, 78, 0.1), transparent 40%),
    var(--paper-warm);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
}

.code-card__label {
  display: block;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--muted);
}

.code-card__code {
  display: block;
  margin: 6px 0 12px;
  font-family: var(--font-mono);
  font-size: 44px;
  font-weight: 800;
  letter-spacing: 0.22em;
  text-indent: 0.22em;
  line-height: 1;
  color: var(--ink);
}

.code-card .btn {
  margin: 0 auto;
  gap: 5px;
}

.code-card p {
  margin-top: 10px;
  font-size: 10.5px;
  color: var(--muted);
}

.seats {
  display: grid;
  gap: 8px;
  margin-top: 14px;
}

.seat {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  min-width: 0;
}

.seat--me {
  border-color: rgba(255, 43, 78, 0.3);
  background: rgba(255, 43, 78, 0.035);
}

.seat--empty {
  border-style: dashed;
  background: var(--paper-warm);
}

.seat__mark {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
}

.seat__mark--ghost {
  border: 1px dashed var(--line-strong);
  background: transparent;
}

.seat__avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 900;
}

.seat__avatar--ghost {
  color: var(--muted);
  background: var(--paper-deep);
}

.seat__body {
  display: grid;
  gap: 3px;
  flex: 1;
  min-width: 0;
}

.seat__body b {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13.5px;
  font-weight: 800;
  min-width: 0;
}

.seat__name {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.seat__body b em {
  flex: none;
  font-style: normal;
  font-size: 9px;
  color: var(--coral);
}

.seat__body b svg {
  flex: none;
}

.seat__body span {
  font-size: 10.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.seat__tag {
  flex: none;
  padding: 3px 8px;
  font-size: 9.5px;
  font-weight: 700;
  color: var(--muted);
  background: var(--paper-deep);
  border-radius: 999px;
}

.seat__tag.is-ready {
  color: var(--lime-deep);
  background: rgba(22, 163, 74, 0.1);
}

.lobby__foot {
  margin-top: 16px;
}

.wait-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 50px;
  font-size: 12.5px;
  color: var(--muted);
  background: var(--paper-warm);
  border: 1px dashed var(--line-strong);
  border-radius: var(--r-md);
}

.lobby__seat {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin-top: 10px;
  font-size: 10.5px;
  color: var(--muted);
}

.lobby__seat-sep {
  color: var(--muted-2);
}

.lobby__seat .is-full {
  color: var(--coral);
  font-weight: 700;
}

.lobby__rule {
  margin-top: 4px;
  font-size: 10.5px;
  line-height: 1.6;
  color: var(--muted);
  text-align: center;
}

/* 倒计时 */
.countdown {
  display: grid;
  place-items: center;
  padding-top: 15vh;
  text-align: center;
}

.countdown__num {
  margin: 10px 0 4px;
  font-family: var(--font-mono);
  font-size: clamp(84px, 26vw, 120px);
  font-weight: 800;
  line-height: 1;
  color: var(--coral);
  animation: count-pop 0.9s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.countdown__title {
  font-size: 22px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.countdown__sub {
  margin-top: 6px;
  font-size: 12px;
  color: var(--muted);
}

.countdown__meta {
  display: flex;
  gap: 9px;
  margin-top: 18px;
}

.countdown__meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  font-size: 10.5px;
  color: var(--ink-2);
  background: var(--paper-warm);
  border: 1px solid var(--line);
  border-radius: 999px;
}

@keyframes count-pop {
  0% {
    opacity: 0;
    transform: scale(0.82);
  }
  45% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0.9;
    transform: scale(1);
  }
}

/* 计分板：2–4 人 2×2 紧凑网格 */
.scoreboard {
  margin: 10px 0 8px;
}

.scoreboard__head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.scoreboard__vs {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--muted-2);
}

.scoreboard__count {
  font-size: 10px;
  color: var(--muted);
}

.scoreboard__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.pcell {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 8px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 12px;
  min-width: 0;
}

.pcell--me {
  border-color: rgba(255, 43, 78, 0.28);
  background: rgba(255, 43, 78, 0.04);
}

.pcell__mark {
  width: 6px;
  height: 6px;
  flex: none;
  border-radius: 50%;
}

.pcell__avatar {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 900;
}

.pcell__body {
  display: grid;
  gap: 3px;
  flex: 1;
  min-width: 0;
}

.pcell__body b {
  display: block;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pcell__body em {
  margin-left: 3px;
  font-style: normal;
  font-size: 9px;
  color: var(--coral);
}

.pcell__lives {
  display: inline-flex;
  gap: 2px;
}

.pcell__lives i {
  width: 9px;
  height: 3px;
  border-radius: 2px;
  background: var(--lime);
}

.pcell__lives i.is-off {
  background: var(--line-strong);
}

.pcell__score {
  flex: none;
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 800;
}

.rack {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 9px;
  font-size: 10.5px;
  color: var(--muted);
  min-width: 0;
}

.rack__round {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

.rack__timer {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 800;
  color: var(--ink);
  background: var(--paper-warm);
  border-radius: 999px;
  flex: none;
}

.rack__timer.is-low {
  color: #fff;
  background: var(--coral);
}

.rack__found {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: auto;
  flex: none;
}

.rack__found i {
  width: 9px;
  height: 9px;
  border: 1.5px solid var(--line-strong);
  border-radius: 50%;
  background: #fff;
}

.rack__found i.is-on {
  border-color: var(--lime);
  background: var(--lime);
}

.rack__found b {
  margin-left: 2px;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-2);
}

.play-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 9px;
  font-size: 10.5px;
  color: var(--muted);
}

.play-bar__lock {
  color: var(--coral);
  font-weight: 700;
}

.play-bar__round {
  font-family: var(--font-mono);
  color: var(--ink-2);
  white-space: nowrap;
}

/* 回合结算 */
.interlude {
  padding-top: 16px;
  text-align: center;
}

.interlude__badge {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  margin: 6px auto 12px;
  color: #fff;
  background: var(--coral);
  border-radius: 17px;
  box-shadow: 0 10px 22px rgba(255, 43, 78, 0.24);
}

.interlude__title {
  margin-top: 6px;
  font-size: 23px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.interlude__sub {
  margin-top: 5px;
  font-size: 11.5px;
  color: var(--muted);
}

.tally {
  display: grid;
  gap: 7px;
  margin: 16px 0 12px;
}

.tally__row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  min-width: 0;
}

.tally__row.is-win {
  border-color: rgba(245, 158, 11, 0.4);
  background: rgba(245, 158, 11, 0.06);
}

.tally__mark {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
}

.tally__name {
  font-size: 12.5px;
  font-weight: 800;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tally__name em {
  margin-left: 4px;
  font-style: normal;
  font-size: 9px;
  color: var(--coral);
}

.tally__found {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--muted);
  white-space: nowrap;
  flex: none;
}

.tally__score {
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 800;
  flex: none;
}

.interlude__total {
  display: grid;
  gap: 7px;
  padding: 11px 13px;
  margin-bottom: 14px;
  text-align: left;
  background: var(--paper-warm);
  border-radius: var(--r-md);
}

.interlude__total-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.totals {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.totals__item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 3px 7px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 999px;
  min-width: 0;
}

.totals__item.is-me {
  border-color: rgba(255, 43, 78, 0.3);
  background: rgba(255, 43, 78, 0.04);
}

.totals__item i {
  width: 6px;
  height: 6px;
  flex: none;
  border-radius: 50%;
}

.totals__item em {
  font-style: normal;
  font-size: 10px;
  color: var(--ink-2);
  max-width: 4.6em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.totals__item b {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 800;
  color: var(--ink);
}

/* 总结算 */
.match {
  padding-top: 14px;
  text-align: center;
}

.match__title {
  margin-top: 6px;
  font-size: 30px;
  font-weight: 900;
  letter-spacing: -0.04em;
}

.match__sub {
  margin-top: 6px;
  font-size: 12px;
  color: var(--muted);
}

.rank {
  display: grid;
  gap: 7px;
  margin: 18px 0 12px;
  text-align: left;
}

.rank__row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 12px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  min-width: 0;
}

.rank__row.is-top {
  border-color: rgba(245, 158, 11, 0.45);
  background: rgba(245, 158, 11, 0.07);
}

.rank__row.is-me {
  box-shadow: inset 3px 0 0 rgba(255, 43, 78, 0.5);
}

.rank__no {
  width: 16px;
  flex: none;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 800;
  color: var(--muted-2);
  text-align: center;
}

.rank__row.is-top .rank__no {
  color: var(--yellow);
}

.rank__mark {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
}

.rank__avatar {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 900;
}

.rank__name {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank__name em {
  margin-left: 4px;
  font-style: normal;
  font-size: 9px;
  color: var(--coral);
}

.rank__crown {
  flex: none;
  padding: 2px 7px;
  font-size: 9px;
  font-weight: 800;
  color: #8a5a00;
  background: rgba(245, 158, 11, 0.18);
  border-radius: 999px;
}

.rank__score {
  flex: none;
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
}

.match__rounds {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-bottom: 18px;
}

.match__round {
  display: grid;
  gap: 1px;
  padding: 6px 11px;
  background: var(--paper-warm);
  border: 1px solid var(--line);
  border-radius: 9px;
}

.match__round span {
  font-family: var(--font-mono);
  font-size: 8.5px;
  color: var(--muted);
}

.match__round b {
  font-size: 11px;
}

.match__round.is-empty {
  font-size: 10.5px;
  color: var(--muted);
}

.match__actions {
  display: grid;
  gap: 8px;
}

.room__foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 16px;
  font-size: 10px;
  color: var(--muted-2);
}

.invite-top {
  gap: 5px;
  min-height: 36px;
  padding: 0 12px;
  font-size: 12px;
}

.room__leave {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  color: var(--muted);
}

.room__leave:hover {
  color: var(--coral);
}

.room__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--line-strong);
}

.room__dot.is-on {
  background: var(--lime);
}

.spin {
  animation: spin 0.9s linear infinite;
}

.muted {
  color: var(--muted-2);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .countdown__num,
  .spin {
    animation: none;
  }
}
</style>