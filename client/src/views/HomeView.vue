<script setup lang="ts">
import { ArrowRight, CircleHelp, Sparkles, Swords, Target, Trophy } from "@lucide/vue";
import { useRouter } from "vue-router";
import { SOLO_STAGES } from "@spot/shared";
import { AuthButton } from "@peigexing/auth-kit/vue";
import BrandMark from "@/components/BrandMark.vue";
import SoundToggle from "@/components/SoundToggle.vue";
import { useSoloStore } from "@/stores/solo";
import { useUiStore } from "@/stores/ui";

const router = useRouter();
const ui = useUiStore();
const solo = useSoloStore();
</script>

<template>
  <main class="home">
    <header class="home__nav">
      <BrandMark size="md" subtitle="来找茬 · SPOT THE DIFFERENCE" href="https://123.249.108.2" />
      <div class="home__tools">
        <AuthButton />
        <button class="icon-btn" type="button" aria-label="查看玩法" @click="ui.openRules">
          <CircleHelp :size="20" :stroke-width="1.8" />
        </button>
        <SoundToggle />
      </div>
    </header>

    <section class="hero">
      <p class="hero__eyebrow">FIND THE 5 DIFFERENCES</p>
      <h1 class="hero__title">来找<span>茬</span></h1>
      <p class="hero__desc">两张几乎一样的画，藏着 5 处不一样。<br />一个人练眼力，两个人抢分数。</p>
      <div class="hero__stat">
        <span><b>{{ solo.cleared }}</b>/{{ SOLO_STAGES.length }} 关</span>
        <span class="hero__dot" />
        <span><b>{{ solo.totalStars }}</b> 颗星</span>
      </div>
    </section>

    <section class="modes" aria-label="选择游戏模式">
      <button class="mode mode--solo" type="button" @click="router.push('/solo')">
        <span class="mode__icon"><Target :size="23" :stroke-width="1.9" /></span>
        <span class="mode__body">
          <span class="mode__title">单人闯关</span>
          <span class="mode__desc">{{ SOLO_STAGES.length }} 关递进 · 60 秒限时 · 星级存档</span>
        </span>
        <span class="mode__cta">开始 <ArrowRight :size="15" /></span>
      </button>

      <button class="mode mode--pk" type="button" @click="router.push('/pk')">
        <span class="mode__icon"><Swords :size="23" :stroke-width="1.9" /></span>
        <span class="mode__body">
          <span class="mode__title">多人 PK</span>
          <span class="mode__desc">同一张图 2–4 人抢分 · 3 回合 · 实时比分</span>
        </span>
        <span class="mode__cta">开房 <ArrowRight :size="15" /></span>
      </button>
    </section>

    <section class="facts">
      <span><b>5–7</b> 处不同</span>
      <span><b>{{ SOLO_STAGES.length }}</b> 张关卡</span>
      <span><b>2–4</b> 人抢分</span>
    </section>

    <section class="preview">
      <div class="preview__head">
        <span class="kicker"><Sparkles :size="12" /> 今日推荐</span>
        <span class="preview__stars"><Trophy :size="13" /> {{ SOLO_STAGES.length }} 关待征服</span>
      </div>
      <div class="preview__scenes">
        <span>深夜咖啡馆</span>
        <span>珊瑚海湾</span>
        <span>深空补给站</span>
        <span>森林营地</span>
      </div>
    </section>

    <footer class="home__footer">
      <button class="rules" type="button" @click="ui.openRules">
        第一次玩？30 秒读完规则 <ArrowRight :size="14" />
      </button>
      <div class="copy"><BrandMark size="sm" /> <span>培歌行 · © 2026</span></div>
    </footer>
  </main>
</template>

<style scoped>
.home {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding: 0 20px calc(16px + var(--safe-bottom));
  background:
    radial-gradient(circle at 88% 4%, rgba(255, 43, 78, 0.12), transparent 30%),
    radial-gradient(circle at 4% 66%, rgba(22, 163, 74, 0.08), transparent 32%),
    #ffffff;
  overflow: hidden;
}

.home__nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(14px + var(--safe-top)) 0 0;
}

.home__tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hero {
  padding-top: clamp(22px, 5vh, 44px);
  text-align: center;
}

.hero__eyebrow {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--muted);
}

.hero__title {
  margin-top: 8px;
  font-size: clamp(44px, 14vw, 58px);
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: -0.04em;
  color: var(--ink);
}

.hero__title span {
  color: var(--coral);
}

.hero__desc {
  margin: 12px auto 0;
  max-width: 320px;
  font-size: 13px;
  line-height: 1.75;
  color: var(--ink-2);
}

.hero__stat {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
  padding: 5px 13px;
  font-size: 11px;
  color: var(--muted);
  background: var(--paper-warm);
  border: 1px solid var(--line);
  border-radius: 999px;
}

.hero__stat b {
  color: var(--ink);
  font-size: 13px;
}

.hero__dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--line-strong);
}

.modes {
  display: grid;
  gap: 14px;
  margin-top: clamp(22px, 4vh, 34px);
}

.mode {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 14px 12px;
  text-align: left;
  background: #fff;
  border: 1.5px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.12s ease;
}

.mode:active {
  transform: scale(0.985);
}

.mode--solo:hover {
  border-color: var(--lime);
  box-shadow: 0 6px 20px rgba(22, 163, 74, 0.12);
}

.mode--pk:hover {
  border-color: var(--coral);
  box-shadow: 0 6px 20px rgba(255, 43, 78, 0.12);
}

.mode__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 14px;
}

.mode--solo .mode__icon {
  color: var(--lime);
  background: rgba(22, 163, 74, 0.1);
}

.mode--pk .mode__icon {
  color: var(--coral);
  background: var(--coral-soft);
}

.mode__body {
  display: grid;
  gap: 4px;
  min-width: 0;
  flex: 1 1 0;
}

.mode__title {
  font-size: 15.5px;
  font-weight: 800;
}

.mode__desc {
  font-size: 11px;
  line-height: 1.45;
  color: var(--muted);
  white-space: normal;
}

.mode__cta {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: none;
  padding: 6px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.mode--solo .mode__cta {
  color: var(--lime);
  background: rgba(22, 163, 74, 0.1);
}

.mode--pk .mode__cta {
  color: var(--coral);
  background: var(--coral-soft);
}

.facts {
  display: flex;
  justify-content: center;
  gap: 18px;
  margin-top: 18px;
  font-size: 11px;
  color: var(--muted);
}

.facts b {
  color: var(--ink);
  font-size: 13px;
}

.preview {
  margin-top: 22px;
  padding: 14px;
  background: var(--paper-warm);
  border: 1px dashed var(--line-strong);
  border-radius: var(--r-md);
}

.preview__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.preview__stars {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: var(--muted);
}

.preview__scenes {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.preview__scenes span {
  padding: 4px 9px;
  font-size: 11px;
  color: var(--ink-2);
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 999px;
}

.home__footer {
  margin-top: auto;
  padding-top: 22px;
  text-align: center;
}

.rules {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 16px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--panel-strong);
  color: var(--ink-2);
  font-size: 12px;
  font-weight: 600;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.rules:hover {
  border-color: var(--coral);
  color: var(--coral);
}

.copy {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 14px;
  font-size: 11px;
  color: var(--muted-2);
}
</style>