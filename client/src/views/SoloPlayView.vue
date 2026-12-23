<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowRight, RotateCcw, Star, Timer, Trophy, X } from "@lucide/vue";
import {
  SOLO_MISS_PENALTY_MS,
  SOLO_SECONDS,
  SOLO_STAGES,
  SOLO_TARGET_SPOTS,
  createLevel,
  findHit,
  getScene,
  starRating
} from "@spot/shared";
import type { FoundMark } from "@spot/shared";
import SceneBoard from "@/components/SceneBoard.vue";
import TopBar from "@/components/TopBar.vue";
import { useAudioStore } from "@/stores/audio";
import { useSoloStore } from "@/stores/solo";
import { useUiStore } from "@/stores/ui";

const route = useRoute();
const router = useRouter();
const solo = useSoloStore();
const ui = useUiStore();
const audio = useAudioStore();

const stageId = computed(() => String(route.params.stageId ?? ""));
const stage = computed(() => SOLO_STAGES.find((item) => item.id === stageId.value) ?? null);
const scene = computed(() => (stage.value ? getScene(stage.value.sceneId) : null));
const level = computed(() =>
  stage.value ? createLevel(stage.value.sceneId, stage.value.seed, SOLO_TARGET_SPOTS) : null
);

const found = ref<FoundMark[]>([]);
const misses = ref(0);
const combo = ref(0);
const bestCombo = ref(0);
const score = ref(0);
const phase = ref<"playing" | "won" | "lost">("playing");
const remaining = ref(SOLO_SECONDS * 1000);
const wrong = ref<{ x: number; y: number; id: number } | null>(null);
const stars = ref(0);
const elapsed = ref(0);

let deadline = 0;
let timer: number | null = null;
let wrongTimer: number | null = null;
let settled = false;
let lastTickSecond = -1;

const limit = SOLO_SECONDS * 1000;
const progress = computed(() => Math.round((remaining.value / limit) * 100));
const foundCount = computed(() => found.value.length);
const nextStage = computed(() => {
  const index = SOLO_STAGES.findIndex((item) => item.id === stageId.value);
  return index >= 0 ? SOLO_STAGES[index + 1] ?? null : null;
});

function stopTimer(): void {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
}

function tick(): void {
  if (phase.value !== "playing") return;
  remaining.value = Math.max(0, deadline - Date.now());
  if (remaining.value <= 0) {
    finish(false);
    return;
  }
  if (remaining.value <= 10000) {
    const sec = Math.ceil(remaining.value / 1000);
    if (sec !== lastTickSecond) {
      lastTickSecond = sec;
      audio.playSfx("tick");
    }
  }
}

function startTimer(): void {
  stopTimer();
  deadline = Date.now() + limit;
  remaining.value = limit;
  timer = window.setInterval(tick, 100);
}

function finish(won: boolean): void {
  if (settled) return;
  settled = true;
  stopTimer();
  phase.value = won ? "won" : "lost";
  audio.playSfx(won ? "win" : "lose");
  elapsed.value = Math.min(limit, Math.max(0, limit - remaining.value));
  if (won && stage.value) {
    stars.value = starRating(remaining.value, limit, misses.value);
    solo.record(stage.value.id, stars.value, elapsed.value);
  }
}

function handlePick(point: { x: number; y: number }): void {
  if (phase.value !== "playing" || !level.value) return;
  const hit = findHit(level.value.spots, point.x, point.y);
  if (!hit) {
    misses.value += 1;
    combo.value = 0;
    deadline -= SOLO_MISS_PENALTY_MS;
    remaining.value = Math.max(0, deadline - Date.now());
    wrong.value = { ...point, id: Date.now() };
    if (wrongTimer !== null) window.clearTimeout(wrongTimer);
    wrongTimer = window.setTimeout(() => {
      wrong.value = null;
    }, 620);
    if (navigator.vibrate) navigator.vibrate(40);
    audio.playSfx("miss");
    if (remaining.value <= 0) finish(false);
    else ui.toast("没找到，扣 3 秒", "coral", 1400);
    return;
  }
  if (found.value.some((mark) => mark.spotId === hit.id)) {
    audio.playSfx("click");
    ui.toast("这处已经找到啦", "cream", 1300);
    return;
  }
  found.value = [
    ...found.value,
    { spotId: hit.id, playerId: "me", name: "我", at: Date.now() }
  ];
  combo.value += 1;
  bestCombo.value = Math.max(bestCombo.value, combo.value);
  score.value += 100 + Math.max(0, combo.value - 1) * 20;
  if (navigator.vibrate) navigator.vibrate(18);
  audio.playSfx("hit", { combo: combo.value });
  if (found.value.length >= level.value.spots.length) finish(true);
}

function reset(): void {
  stopTimer();
  if (wrongTimer !== null) window.clearTimeout(wrongTimer);
  found.value = [];
  misses.value = 0;
  combo.value = 0;
  bestCombo.value = 0;
  score.value = 0;
  stars.value = 0;
  elapsed.value = 0;
  wrong.value = null;
  phase.value = "playing";
  settled = false;
  lastTickSecond = -1;
  startTimer();
}

function replay(): void {
  reset();
}

function goNext(): void {
  if (nextStage.value) void router.push(`/solo/${nextStage.value.id}`);
  else void router.push("/solo");
}

onMounted(() => {
  if (!stage.value) {
    void router.replace("/solo");
    return;
  }
  reset();
});

watch(stageId, () => {
  if (!stage.value) {
    void router.replace("/solo");
    return;
  }
  reset();
});

onBeforeUnmount(stopTimer);

function formatSeconds(ms: number): string {
  return (ms / 1000).toFixed(1);
}
</script>

<template>
  <main v-if="stage && scene && level" class="play">
    <TopBar :title="stage.name" back-to="/solo">
      <template #actions>
        <span class="timer-chip" :class="{ 'timer-chip--low': remaining <= 10000 }">
          <Timer :size="14" :stroke-width="2.2" />
          <b>{{ formatSeconds(remaining) }}</b>
        </span>
      </template>
    </TopBar>

    <section class="hud">
      <div class="hud__row">
        <span class="kicker">{{ scene.meta.en }} · STAGE {{ stageId.replace("s", "") }}</span>
        <span class="hud__score">{{ score }} 分</span>
      </div>

      <div class="hud__bar">
        <div class="hud__bar-fill" :style="{ width: `${progress}%` }" :class="{ 'is-low': remaining <= 10000 }" />
      </div>

      <div class="hud__meta">
        <div class="hud__spots">
          <span v-for="(_, index) in SOLO_TARGET_SPOTS" :key="index" class="spot-dot" :class="{ 'is-on': index < foundCount }" />
          <b>{{ foundCount }} / {{ SOLO_TARGET_SPOTS }}</b>
        </div>
        <span v-if="combo > 1" class="hud__combo">连击 ×{{ combo }}</span>
        <span v-else class="hud__hint">{{ stage.hint }}</span>
      </div>
    </section>

    <SceneBoard
      :level="level"
      :found="found"
      my-id="me"
      :active="phase === 'playing'"
      :wrong="wrong"
      @pick="handlePick"
    />

    <footer class="play__foot">
      <span>上图是原图，下图被动了手脚</span>
      <span class="play__miss">失误 {{ misses }}</span>
    </footer>

    <Transition name="sheet">
      <div v-if="phase !== 'playing'" class="result">
        <div class="result__card">
          <div class="result__badge" :class="phase === 'won' ? 'is-win' : 'is-lose'">
            <Trophy v-if="phase === 'won'" :size="26" :stroke-width="1.8" />
            <X v-else :size="26" :stroke-width="2" />
          </div>

          <p class="eyebrow">{{ phase === "won" ? "STAGE CLEAR" : "TIME UP" }}</p>
          <h2 class="result__title">{{ phase === "won" ? "全部找到了" : "时间到" }}</h2>
          <p class="result__sub">
            {{ phase === "won" ? stage.name : `还差 ${SOLO_TARGET_SPOTS - foundCount} 处，再来一次？` }}
          </p>

          <div v-if="phase === 'won'" class="result__stars">
            <Star
              v-for="n in 3"
              :key="n"
              :size="30"
              :stroke-width="1.6"
              :fill="n <= stars ? 'currentColor' : 'none'"
              :class="{ 'is-on': n <= stars }"
            />
          </div>

          <div class="result__grid">
            <div><span>用时</span><b>{{ formatSeconds(elapsed) }}s</b></div>
            <div><span>失误</span><b>{{ misses }}</b></div>
            <div><span>得分</span><b>{{ score }}</b></div>
            <div><span>最高连击</span><b>×{{ bestCombo }}</b></div>
          </div>

          <div class="result__actions">
            <button v-if="nextStage && phase === 'won'" class="btn btn--coral btn--block" type="button" @click="goNext">
              下一关 · {{ nextStage.name }} <ArrowRight :size="16" />
            </button>
            <button v-if="phase === 'won' && !nextStage" class="btn btn--lime btn--block" type="button" @click="router.push('/solo')">
              全部通关，查看关卡 <Trophy :size="16" />
            </button>
            <div class="result__row">
              <button class="btn btn--ghost" type="button" @click="replay">
                <RotateCcw :size="15" /> 重玩
              </button>
              <button class="btn btn--cream" type="button" @click="router.push('/solo')">返回关卡</button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </main>
</template>

<style scoped>
.play {
  min-height: 100dvh;
  padding: 0 16px calc(18px + var(--safe-bottom));
}

.timer-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  color: var(--ink);
  background: var(--paper-warm);
  border: 1px solid var(--line);
  border-radius: 999px;
}

.timer-chip b {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 800;
}

.timer-chip--low {
  color: #fff;
  background: var(--coral);
  border-color: var(--coral);
}

.hud {
  margin: 12px 2px 10px;
}

.hud__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.hud__score {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 800;
  color: var(--coral);
}

.hud__bar {
  height: 6px;
  margin-top: 8px;
  background: var(--paper-deep);
  border-radius: 999px;
  overflow: hidden;
}

.hud__bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--lime), #6cc47f);
  border-radius: 999px;
  transition: width 0.1s linear, background 0.25s ease;
}

.hud__bar-fill.is-low {
  background: linear-gradient(90deg, var(--coral), #ff8093);
}

.hud__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 9px;
}

.hud__spots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.hud__spots b {
  margin-left: 3px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink-2);
}

.spot-dot {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 1.5px solid var(--line-strong);
  background: #fff;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.spot-dot.is-on {
  border-color: var(--lime);
  background: var(--lime);
}

.hud__combo {
  padding: 4px 9px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 800;
  color: #fff;
  background: var(--coral);
  border-radius: 999px;
}

.hud__hint {
  font-size: 10.5px;
  color: var(--muted-2);
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.play__foot {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  font-size: 10.5px;
  color: var(--muted);
}

.play__miss {
  font-family: var(--font-mono);
  color: var(--muted-2);
}

.result {
  position: fixed;
  z-index: 60;
  inset: 0;
  display: grid;
  place-items: end center;
  padding: 0 16px calc(16px + var(--safe-bottom));
  background: rgba(20, 20, 30, 0.42);
  backdrop-filter: blur(5px);
}

.result__card {
  width: min(100%, 480px);
  padding: 22px 20px 18px;
  background: #fff;
  border-radius: 22px;
  box-shadow: 0 24px 60px rgba(20, 20, 30, 0.24);
  text-align: center;
  animation: result-rise 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.result__badge {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin: -44px auto 10px;
  color: #fff;
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(20, 20, 30, 0.16);
}

.result__badge.is-win {
  background: var(--lime);
}

.result__badge.is-lose {
  background: var(--coral);
}

.result__title {
  margin-top: 3px;
  font-size: 22px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.result__sub {
  margin-top: 5px;
  font-size: 12px;
  color: var(--muted);
}

.result__stars {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin: 14px 0 4px;
  color: var(--line-strong);
}

.result__stars .is-on {
  color: #f59e0b;
  filter: drop-shadow(0 4px 8px rgba(245, 158, 11, 0.28));
}

.result__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin: 14px 0 4px;
}

.result__grid div {
  padding: 8px 4px;
  background: var(--paper-warm);
  border-radius: 10px;
}

.result__grid span {
  display: block;
  font-size: 10px;
  color: var(--muted);
}

.result__grid b {
  display: block;
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 800;
}

.result__actions {
  display: grid;
  gap: 8px;
  margin-top: 14px;
}

.result__actions .btn {
  gap: 6px;
}

.result__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.result__row .btn {
  gap: 6px;
}

@keyframes result-rise {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .result__card {
    animation: none;
  }
}
</style>