<script setup lang="ts">
import { useUiStore } from "@/stores/ui";

const ui = useUiStore();
</script>

<template>
  <Teleport to="body">
    <div class="toast-stack" aria-live="polite">
      <div v-for="item in ui.toasts" :key="item.id" class="toast" :class="`toast--${item.tone}`">
        {{ item.message }}
      </div>
    </div>
  </Teleport>
</template>