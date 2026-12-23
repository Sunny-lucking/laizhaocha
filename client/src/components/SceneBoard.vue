<script setup lang="ts">
import { computed } from "vue";
import { renderLevel } from "@spot/shared";
import type { FoundMark, LevelData } from "@spot/shared";

const props = withDefaults(
  defineProps<{
    level: LevelData;
    found?: FoundMark[];
    myId?: string;
    active?: boolean;
    wrong?: { x: number; y: number; id: number } | null;
    playerColors?: Record<string, string>;
  }>(),
  { found: () => [], myId: "", active: true, wrong: null, playerColors: () => ({}) }
);

const emit = defineEmits<{ pick: [{ x: number; y: number }] }>();

const leftSvg = computed(() => renderLevel(props.level, "left"));
const rightSvg = computed(() => renderLevel(props.level, "right"));

const MINE_COLOR = "#16a34a";
const RIVAL_COLOR = "#6f8cff";

interface MarkView {
  id: string;
  x: number;
  y: number;
  r: number;
  mine: boolean;
  color: string;
}

/** 把 #rrggbb 转成带透明度的 rgba，用于边框发光与底色。 */
function withAlpha(hex: string, alpha: number): string {
  const value = hex.trim().replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  if (full.length < 6) return `rgba(22, 163, 74, ${alpha})`;
  const num = Number.parseInt(full.slice(0, 6), 16);
  if (!Number.isFinite(num)) return `rgba(22, 163, 74, ${alpha})`;
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

function colorFor(playerId: string): string {
  const picked = props.playerColors[playerId];
  if (picked) return picked;
  return playerId === props.myId ? MINE_COLOR : RIVAL_COLOR;
}

const marks = computed<MarkView[]>(() =>
  props.found
    .map((mark) => {
      const spot = props.level.spots.find((item) => item.id === mark.spotId);
      return spot
        ? {
            id: `${spot.id}-${mark.playerId}`,
            x: spot.x,
            y: spot.y,
            r: spot.r,
            mine: mark.playerId === props.myId,
            color: colorFor(mark.playerId)
          }
        : null;
    })
    .filter((item): item is MarkView => item !== null)
);

function markStyle(mark: MarkView): Record<string, string> {
  return {
    ...styleFor(mark.x, mark.y, mark.r),
    borderColor: mark.color,
    background: withAlpha(mark.color, 0.18),
    boxShadow: `0 0 0 3px ${withAlpha(mark.color, 0.14)}, 0 6px 14px ${withAlpha(mark.color, 0.18)}`
  };
}

function pick(event: MouseEvent): void {
  if (!props.active) return;
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const x = ((event.clientX - rect.left) / rect.width) * 1000;
  const y = ((event.clientY - rect.top) / rect.height) * 700;
  emit("pick", { x: Math.round(x), y: Math.round(y) });
}

function styleFor(x: number, y: number, r: number): Record<string, string> {
  return {
    left: `${(x / 1000) * 100}%`,
    top: `${(y / 700) * 100}%`,
    width: `${(r * 2 / 1000) * 100}%`,
    height: `${(r * 2 / 700) * 100}%`
  };
}
</script>

<template>
  <div class="board">
    <div class="board__frame">
      <span class="board__tag">原图</span>
      <div class="board__canvas" :class="{ 'is-idle': !active }" @click="pick">
        <div class="board__svg" v-html="leftSvg" />
        <div class="board__layer">
          <span
            v-for="mark in marks"
            :key="`l-${mark.id}`"
            class="mark"
            :class="{ 'mark--mine': mark.mine }"
            :style="markStyle(mark)"
          >
            <span class="mark__dot" :style="{ background: mark.color }" />
          </span>
          <span
            v-if="wrong"
            :key="`lw-${wrong.id}`"
            class="wrong"
            :style="styleFor(wrong.x, wrong.y, 34)"
          />
        </div>
      </div>
    </div>

    <div class="board__frame">
      <span class="board__tag board__tag--accent">找不同</span>
      <div class="board__canvas" :class="{ 'is-idle': !active }" @click="pick">
        <div class="board__svg" v-html="rightSvg" />
        <div class="board__layer">
          <span
            v-for="mark in marks"
            :key="`r-${mark.id}`"
            class="mark"
            :class="{ 'mark--mine': mark.mine }"
            :style="markStyle(mark)"
          >
            <span class="mark__dot" :style="{ background: mark.color }" />
          </span>
          <span
            v-if="wrong"
            :key="`rw-${wrong.id}`"
            class="wrong"
            :style="styleFor(wrong.x, wrong.y, 34)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.board {
  display: grid;
  gap: 9px;
}

.board__frame {
  position: relative;
  border: 1px solid var(--line-strong);
  border-radius: 18px;
  overflow: hidden;
  background: var(--paper-deep);
  box-shadow: var(--shadow-sm);
}

.board__tag {
  position: absolute;
  z-index: 2;
  top: 9px;
  left: 9px;
  padding: 3px 9px;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--ink-2);
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 999px;
  backdrop-filter: blur(6px);
  pointer-events: none;
}

.board__tag--accent {
  color: #fff;
  background: rgba(255, 43, 78, 0.9);
  border-color: rgba(255, 43, 78, 0.7);
}

.board__canvas {
  position: relative;
  width: 100%;
  aspect-ratio: 1000 / 700;
  cursor: crosshair;
  touch-action: manipulation;
}

.board__canvas.is-idle {
  cursor: default;
}

.board__svg {
  position: absolute;
  inset: 0;
}

.board__svg :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.board__layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* 默认色为「自己」的绿色；多人抢分时由 inline style 按玩家覆盖 */
.mark {
  position: absolute;
  display: grid;
  place-items: center;
  border: 3px solid var(--lime);
  border-radius: 50%;
  background: rgba(22, 163, 74, 0.18);
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.14), 0 6px 14px rgba(22, 163, 74, 0.18);
  transform: translate(-50%, -50%);
  animation: mark-pop 0.34s cubic-bezier(0.22, 1.4, 0.4, 1);
}

.mark__dot {
  width: 22%;
  height: 22%;
  border-radius: 50%;
  background: var(--lime);
}

.wrong {
  position: absolute;
  border: 3px solid var(--coral);
  border-radius: 50%;
  background: rgba(255, 43, 78, 0.12);
  transform: translate(-50%, -50%);
  animation: wrong-flash 0.55s ease;
}

.wrong::before,
.wrong::after {
  content: "";
  position: absolute;
  left: 18%;
  top: 46%;
  width: 64%;
  height: 3px;
  border-radius: 2px;
  background: var(--coral);
  transform: rotate(45deg);
}

.wrong::after {
  transform: rotate(-45deg);
}

@keyframes mark-pop {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.4);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes wrong-flash {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.6);
  }
  40% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.08);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mark,
  .wrong {
    animation: none;
  }
}
</style>