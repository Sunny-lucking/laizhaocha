<script setup lang="ts">
import { X } from "@lucide/vue";

defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ "update:modelValue": [boolean] }>();

function close(): void {
  emit("update:modelValue", false);
}
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="modelValue" class="rules">
        <div class="sheet-backdrop" @click="close" />
        <section class="sheet-panel rules__panel" role="dialog" aria-modal="true" aria-label="玩法说明">
          <div class="sheet-handle" />
          <header class="sheet-head">
            <div>
              <p class="eyebrow">HOW TO PLAY</p>
              <h2 class="sheet-title">60 秒，找出 5 处不同</h2>
            </div>
            <button class="icon-btn icon-btn--sm" type="button" aria-label="关闭" @click="close">
              <X :size="17" :stroke-width="2.4" />
            </button>
          </header>

          <div class="rules__body">
            <div class="rule-card">
              <span class="rule-card__no">01</span>
              <div>
                <h3>上下两张图，只有 5 处不同</h3>
                <p>上图是原图，下图被动过手脚。点中不同的地方，两图会同时亮起标记。</p>
              </div>
            </div>
            <div class="rule-card">
              <span class="rule-card__no">02</span>
              <div>
                <h3>单人闯关 · 手快还要眼稳</h3>
                <p>每关 60 秒，点错一次扣 3 秒。剩余时间越多、失误越少，星级越高。通关后才能解锁下一关。</p>
              </div>
            </div>
            <div class="rule-card">
              <span class="rule-card__no">03</span>
              <div>
                <h3>多人 PK（2–4 人） · 抢同一处不同</h3>
                <p>3 回合，每回合 75 秒。2–4 人同场抢分，先点先得，人越多差异越多（5–7 处）。每找到一处 +100 分，点错扣一条命并锁定 1.6 秒。三回合总分定胜负。</p>
              </div>
            </div>
          </div>

          <div class="rules__tips">
            <span class="chip chip--coral">小屏也能玩</span>
            <span class="chip">单人进度自动保存在本机</span>
            <span class="chip">PK 房间为 4 位数字码</span>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.rules__panel {
  max-height: 88dvh;
}

.rules__body {
  display: grid;
  gap: 12px;
}

.rule-card {
  display: flex;
  gap: 12px;
  padding: 14px;
  background: var(--paper-warm);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
}

.rule-card__no {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 800;
  color: var(--coral);
}

.rule-card h3 {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.rule-card p {
  margin-top: 5px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--muted);
}

.rules__tips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 16px;
}
</style>