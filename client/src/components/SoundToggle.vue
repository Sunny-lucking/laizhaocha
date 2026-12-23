<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { AudioLines, Music2, Volume2, VolumeX } from "@lucide/vue";
import { useAudioStore } from "@/stores/audio";

const audio = useAudioStore();
const open = ref(false);
const root = ref<HTMLElement | null>(null);
const anyOn = computed(() => audio.music || audio.sfx);

function onDocPointerDown(event: PointerEvent): void {
  if (!open.value) return;
  const target = event.target as Node | null;
  if (root.value && target && root.value.contains(target)) return;
  open.value = false;
}

function onDocKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") open.value = false;
}

onMounted(() => {
  document.addEventListener("pointerdown", onDocPointerDown);
  window.addEventListener("keydown", onDocKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocPointerDown);
  window.removeEventListener("keydown", onDocKeydown);
});
</script>

<template>
  <div ref="root" class="sound">
    <button
      class="icon-btn"
      type="button"
      :aria-label="anyOn ? '声音设置' : '声音已关闭，点击开启'"
      :aria-expanded="open"
      aria-haspopup="true"
      @click="open = !open"
    >
      <VolumeX v-if="!anyOn" :size="19" :stroke-width="1.9" />
      <Volume2 v-else :size="19" :stroke-width="1.9" />
    </button>

    <Transition name="sound-pop">
      <div v-if="open" class="sound__panel" role="group" aria-label="声音开关">
        <button
          class="sound__row"
          type="button"
          role="switch"
          :aria-checked="audio.music"
          @click="audio.toggleMusic()"
        >
          <span class="sound__label"><Music2 :size="14" :stroke-width="2" /> 背景音乐</span>
          <span class="sound__switch" :class="{ 'is-on': audio.music }" />
        </button>
        <button
          class="sound__row"
          type="button"
          role="switch"
          :aria-checked="audio.sfx"
          @click="audio.toggleSfx()"
        >
          <span class="sound__label"><AudioLines :size="14" :stroke-width="2" /> 音效</span>
          <span class="sound__switch" :class="{ 'is-on': audio.sfx }" />
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.sound {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
}

.sound__panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 80;
  display: grid;
  gap: 2px;
  width: 190px;
  padding: 8px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-lg);
}

.sound__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 8px 8px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
  background: transparent;
  border: 0;
  border-radius: var(--r-sm);
  cursor: pointer;
}

.sound__row:hover,
.sound__row:focus-visible {
  background: var(--paper-warm);
}

.sound__row:focus-visible {
  outline: 2px solid var(--coral);
  outline-offset: 1px;
}

.sound__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--ink-2);
}

.sound__switch {
  position: relative;
  flex: 0 0 auto;
  width: 34px;
  height: 20px;
  background: var(--line-strong);
  border-radius: 999px;
  transition: background 0.18s ease;
}

.sound__switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 2px rgba(20, 20, 30, 0.22);
  transition: transform 0.18s ease;
}

.sound__switch.is-on {
  background: var(--lime);
}

.sound__switch.is-on::after {
  transform: translateX(14px);
}

.sound-pop-enter-active,
.sound-pop-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}

.sound-pop-enter-from,
.sound-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .sound__switch,
  .sound__switch::after,
  .sound-pop-enter-active,
  .sound-pop-leave-active {
    transition: none;
  }
}
</style>
