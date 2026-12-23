<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
    showWord?: boolean;
    subtitle?: string;
    href?: string;
  }>(),
  { size: "md", showWord: true, subtitle: "", href: "" }
);
</script>

<template>
  <component
    :is="href ? 'a' : 'span'"
    class="brand"
    :class="[`brand--${size}`, { 'brand--link': !!href }]"
    :href="href || undefined"
    v-bind="href ? { 'aria-label': '培歌行' } : {}"
  >
    <span class="brand__mark" aria-hidden="true">行</span>
    <span v-if="showWord || subtitle" class="brand__body">
      <span v-if="showWord" class="brand__word">培歌行</span>
      <span v-if="subtitle" class="brand__sub">{{ subtitle }}</span>
    </span>
  </component>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
  color: inherit;
  text-decoration: none;
}

.brand--link {
  cursor: pointer;
}

.brand--link:hover .brand__word,
.brand--link:focus-visible .brand__word {
  color: var(--coral);
}

.brand--link:focus-visible {
  outline: 2px solid var(--coral);
  outline-offset: 4px;
  border-radius: 8px;
}

.brand__mark {
  display: grid;
  place-items: center;
  flex: none;
  color: #fff;
  background: var(--coral);
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 4px 12px rgba(255, 43, 78, 0.26);
}

.brand__body {
  display: grid;
  line-height: 1.15;
}

.brand__word {
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--ink);
}

.brand__sub {
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--muted);
  white-space: nowrap;
}

.brand--sm .brand__mark {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  font-size: 13px;
}
.brand--sm .brand__word {
  font-size: 14px;
}

.brand--md .brand__mark {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  font-size: 17px;
}
.brand--md .brand__word {
  font-size: 17px;
}

.brand--lg .brand__mark {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  font-size: 22px;
}
.brand--lg .brand__word {
  font-size: 21px;
}
.brand--lg .brand__sub {
  font-size: 9px;
  margin-top: 3px;
}
</style>