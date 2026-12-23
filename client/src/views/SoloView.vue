<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { ArrowRight, Lock, Star, Trophy } from "@lucide/vue";
import { SOLO_STAGES, getScene } from "@spot/shared";
import type { SoloStage } from "@spot/shared";
import TopBar from "@/components/TopBar.vue";
import { useSoloStore } from "@/stores/solo";

const router = useRouter();
const solo = useSoloStore();

const stages = computed(() =>
  SOLO_STAGES.map((stage, index) => ({
    ...stage,
    index,
    scene: getScene(stage.sceneId),
    stars: solo.starsFor(stage.id),
    best: solo.msFor(stage.id),
    unlocked: solo.isUnlocked(stage)
  }))
);

const progress = computed(() =>
  Math.round((solo.cleared / Math.max(1, SOLO_STAGES.length)) * 100)
);

function open(stage: SoloStage): void {
  if (!solo.isUnlocked(stage)) return;
  void router.push(`/solo/${stage.id}`);
}

function formatTime(ms: number): string {
  if (!ms) return "--";
  return `${(ms / 1000).toFixed(1)}s`;
}
</script>

<template>
  <main class="page">
    <TopBar title="单人闯关" back-to="/" />

    <section class="overview">
      <div class="overview__left">
        <p class="eyebrow">SOLO CAMPAIGN</p>
        <h1 class="overview__title">练眼力的<br />{{ SOLO_STAGES.length }} 张图</h1>
        <p class="overview__sub">每关 5 处不同，点错扣 3 秒。<br />拿到至少 1 星即可解锁下一关。</p>
      </div>
      <div class="overview__ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#eeeef2" stroke-width="10" />
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="#ff2b4e"
            stroke-width="10"
            stroke-linecap="butt"
            :stroke-dasharray="`${(progress / 100) * 314} 314`"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div class="overview__ring-label">
          <b>{{ solo.cleared }}</b>
          <span>/ {{ SOLO_STAGES.length }}</span>
        </div>
      </div>
    </section>

    <div class="stat-row">
      <div class="stat">
        <span class="stat__label">已通关</span>
        <b>{{ solo.cleared }} / {{ SOLO_STAGES.length }}</b>
      </div>
      <div class="stat">
        <span class="stat__label">总星数</span>
        <b>{{ solo.totalStars }} / {{ SOLO_STAGES.length * 3 }}</b>
      </div>
      <div class="stat">
        <span class="stat__label">难度</span>
        <b>递进</b>
      </div>
    </div>

    <div class="section-head">
      <h2>关卡列表</h2>
      <em>SELECT A STAGE</em>
    </div>

    <section class="stages">
      <button
        v-for="stage in stages"
        :key="stage.id"
        type="button"
        class="stage"
        :class="{ 'stage--locked': !stage.unlocked, 'stage--done': stage.stars > 0 }"
        :style="{ '--stage-accent': stage.scene.meta.accent, '--stage-tint': stage.scene.meta.tint }"
        :disabled="!stage.unlocked"
        @click="open(stage)"
      >
        <div class="stage__top">
          <span class="stage__no">{{ String(stage.index + 1).padStart(2, "0") }}</span>
          <span class="stage__stars">
            <Star
              v-for="n in 3"
              :key="n"
              :size="13"
              :stroke-width="2"
              :fill="n <= stage.stars ? 'currentColor' : 'none'"
              :class="{ 'is-on': n <= stage.stars }"
            />
          </span>
        </div>

        <div class="stage__body">
          <h3>{{ stage.name }}</h3>
          <p>{{ stage.scene.meta.en }}</p>
        </div>

        <div class="stage__foot">
          <span class="stage__hint">{{ stage.hint }}</span>
          <span v-if="stage.best" class="stage__best">{{ formatTime(stage.best) }}</span>
        </div>

        <div v-if="!stage.unlocked" class="stage__lock">
          <Lock :size="20" :stroke-width="2" />
          <span>通关上一关解锁</span>
        </div>
        <span v-else class="stage__go"><ArrowRight :size="15" /></span>
      </button>
    </section>

    <footer class="solo-foot">
      <span><Trophy :size="13" /> 三星条件：剩余 45% 以上时间且失误不超过 1 次</span>
    </footer>
  </main>
</template>

<style scoped>
.page {
  padding-bottom: calc(30px + var(--safe-bottom));
}

.overview {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 10px;
  padding: 18px;
  background:
    radial-gradient(circle at 92% 8%, rgba(255, 43, 78, 0.12), transparent 42%),
    var(--paper-warm);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
}

.overview__left {
  flex: 1;
  min-width: 0;
}

.overview__title {
  margin-top: 5px;
  font-size: 25px;
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.overview__sub {
  margin-top: 7px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--muted);
}

.overview__ring {
  position: relative;
  width: 96px;
  height: 96px;
  flex: none;
}

.overview__ring svg {
  width: 100%;
  height: 100%;
}

.overview__ring-label {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
}

.overview__ring-label b {
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
}

.overview__ring-label span {
  font-size: 10px;
  color: var(--muted);
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
  margin-top: 12px;
}

.stat {
  padding: 11px 12px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
}

.stat__label {
  display: block;
  font-size: 10.5px;
  color: var(--muted);
}

.stat b {
  display: block;
  margin-top: 3px;
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 800;
}

.stages {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px;
}

.stage {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 13px;
  text-align: left;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: border-color 0.15s ease, transform 0.12s ease;
}

.stage:active {
  transform: scale(0.98);
}

.stage:not(.stage--locked):hover {
  border-color: var(--stage-accent);
}

.stage--done {
  background: var(--stage-tint);
}

.stage--locked {
  opacity: 0.62;
  cursor: not-allowed;
}

.stage__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stage__no {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 800;
  color: var(--stage-accent);
}

.stage__stars {
  display: inline-flex;
  gap: 2px;
  color: var(--line-strong);
}

.stage__stars .is-on {
  color: #f59e0b;
}

.stage__body h3 {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.stage__body p {
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 8px;
  letter-spacing: 0.08em;
  color: var(--muted-2);
}

.stage__foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}

.stage__hint {
  min-width: 0;
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.stage__best {
  flex: none;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--muted-2);
}

.stage__go {
  position: absolute;
  right: 11px;
  bottom: 10px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  color: #fff;
  background: var(--stage-accent);
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.stage:hover .stage__go {
  opacity: 1;
}

.stage__lock {
  display: none;
}

.stage--locked .stage__lock {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  color: var(--muted);
}

.stage--locked .stage__foot {
  display: none;
}

.solo-foot {
  margin-top: 18px;
  text-align: center;
  font-size: 11px;
  color: var(--muted);
}

.solo-foot span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

@media (max-width: 340px) {
  .stages {
    grid-template-columns: 1fr;
  }
}
</style>