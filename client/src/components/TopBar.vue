<script setup lang="ts">
import { computed, getCurrentInstance } from "vue";
import { useRouter } from "vue-router";
import { AppHeader } from "@peigexing/auth-kit/vue";
import type { HeaderBrand } from "@peigexing/auth-kit/vue";
import SoundToggle from "@/components/SoundToggle.vue";

/**
 * 顶部导航：使用 @peigexing/auth-kit/vue 的共享 AppHeader（与小账本同款）。
 * 左：返回（可选）+ 品牌；右：页面动作插槽 + 声音开关 + 任意门/登录头像。
 * 本应用固定 560px 窄容器，不启用桌面导航胶囊，避免与右侧动作挤压。
 */
const props = withDefaults(
  defineProps<{
    /** 当前页面标题：作为品牌副标题展示（如关卡名、房间码）；留空用默认副标题 */
    title?: string;
    back?: boolean;
    backTo?: string;
  }>(),
  { title: "", back: true, backTo: "" }
);

const emit = defineEmits<{ back: [] }>();
const router = useRouter();
const instance = getCurrentInstance();

const brand = computed<HeaderBrand>(() => ({
  mark: "茬",
  name: "培歌行",
  sub: props.title || "来找茬 · 眼力挑战",
  to: "https://123.249.108.2",
  ariaLabel: "培歌行首页"
}));

function goBack(): void {
  if (instance?.vnode.props?.onBack) {
    emit("back");
    return;
  }
  if (props.backTo) {
    void router.push(props.backTo);
    return;
  }
  if (typeof window !== "undefined" && window.history.length > 1) {
    router.back();
  } else {
    void router.push("/");
  }
}
</script>

<template>
  <AppHeader :brand="brand" :back="back" me-to="/me" me-external @back="goBack">
    <template #actions>
      <slot name="actions" />
      <SoundToggle />
    </template>
  </AppHeader>
</template>
