<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import { RouterView } from "vue-router";
import RulesSheet from "@/components/RulesSheet.vue";
import ToastStack from "@/components/ToastStack.vue";
import { useAudioStore } from "@/stores/audio";
import { useUiStore } from "@/stores/ui";

const ui = useUiStore();
const audio = useAudioStore();

/** 浏览器要求音频必须在用户手势内启动：首次触摸/按键/点击时解锁。 */
function unlockAudio(): void {
  audio.unlock();
}

function onDocumentClick(event: MouseEvent): void {
  audio.unlock();
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest("button");
  if (button && !(button as HTMLButtonElement).disabled) {
    audio.playSfx("click");
  }
}

onMounted(() => {
  window.addEventListener("pointerdown", unlockAudio, { passive: true });
  window.addEventListener("keydown", unlockAudio);
  document.addEventListener("click", onDocumentClick, true);
});

onBeforeUnmount(() => {
  window.removeEventListener("pointerdown", unlockAudio);
  window.removeEventListener("keydown", unlockAudio);
  document.removeEventListener("click", onDocumentClick, true);
});
</script>

<template>
  <RouterView v-slot="{ Component, route }">
    <Transition name="page" mode="out-in">
      <component :is="Component" :key="route.path" />
    </Transition>
  </RouterView>
  <ToastStack />
  <RulesSheet v-model="ui.rulesOpen" />
</template>
