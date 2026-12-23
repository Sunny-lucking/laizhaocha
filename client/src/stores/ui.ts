// AI生成
import { defineStore } from "pinia";
import { ref } from "vue";

export type ToastTone = "dark" | "coral" | "lime" | "cream";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

export const useUiStore = defineStore("ui", () => {
  const toasts = ref<ToastItem[]>([]);
  const rulesOpen = ref(false);
  let nextId = 1;

  function removeToast(id: number): void {
    toasts.value = toasts.value.filter((item) => item.id !== id);
  }

  function toast(message: string, tone: ToastTone = "dark", duration = 2400): void {
    const id = nextId++;
    toasts.value = [...toasts.value.slice(-2), { id, message, tone }];
    window.setTimeout(() => removeToast(id), duration);
  }

  function openRules(): void {
    rulesOpen.value = true;
  }

  function closeRules(): void {
    rulesOpen.value = false;
  }

  return { toasts, rulesOpen, toast, removeToast, openRules, closeRules };
});