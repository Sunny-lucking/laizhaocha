// AI生成
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { SOLO_STAGES } from "@spot/shared";
import type { SoloStage } from "@spot/shared";

const STORAGE_KEY = "spot:solo:v1";

interface StageBest {
  stars: number;
  ms: number;
}

function readBest(): Record<string, StageBest> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StageBest>;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed;
  } catch {
    return {};
  }
}

export const useSoloStore = defineStore("solo", () => {
  const best = ref<Record<string, StageBest>>(readBest());

  const totalStars = computed(() =>
    SOLO_STAGES.reduce((sum, stage) => sum + (best.value[stage.id]?.stars ?? 0), 0)
  );
  const cleared = computed(() => SOLO_STAGES.filter((stage) => (best.value[stage.id]?.stars ?? 0) > 0).length);

  function starsFor(stageId: string): number {
    return best.value[stageId]?.stars ?? 0;
  }

  function msFor(stageId: string): number {
    return best.value[stageId]?.ms ?? 0;
  }

  function isUnlocked(stage: SoloStage): boolean {
    const index = SOLO_STAGES.findIndex((item) => item.id === stage.id);
    if (index <= 0) return true;
    const previous = SOLO_STAGES[index - 1];
    return previous ? starsFor(previous.id) > 0 : true;
  }

  function record(stageId: string, stars: number, ms: number): void {
    const current = best.value[stageId];
    const next: StageBest = {
      stars: Math.max(current?.stars ?? 0, stars),
      ms: current && current.ms > 0 ? Math.min(current.ms, ms) : ms
    };
    best.value = { ...best.value, [stageId]: next };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(best.value));
    } catch {
      /* 存储不可用时静默降级为本次会话进度 */
    }
  }

  function reset(): void {
    best.value = {};
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  return { best, totalStars, cleared, starsFor, msFor, isUnlocked, record, reset };
});