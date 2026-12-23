<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "ink" | "coral" | "lime" | "cream" | "ghost" | "danger";
    size?: "sm" | "md" | "lg";
    block?: boolean;
    loading?: boolean;
    disabled?: boolean;
    type?: "button" | "submit";
  }>(),
  { variant: "ink", size: "md", block: false, loading: false, disabled: false, type: "button" }
);
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[`btn--${variant}`, size !== 'md' ? `btn--${size}` : '', block ? 'btn--block' : '']"
    :disabled="disabled || loading"
    :aria-busy="loading"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <slot v-else name="icon" />
    <span><slot /></span>
  </button>
</template>