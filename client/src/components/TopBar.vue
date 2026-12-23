<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";
import { getCurrentInstance } from "vue";
import { useRouter } from "vue-router";
import BrandMark from "@/components/BrandMark.vue";
import SoundToggle from "@/components/SoundToggle.vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    back?: boolean;
    backTo?: string;
    plain?: boolean;
  }>(),
  { title: "", back: true, backTo: "", plain: false }
);

const emit = defineEmits<{ back: [] }>();
const router = useRouter();
const instance = getCurrentInstance();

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
  <header class="topbar" :class="{ 'topbar--plain': plain }">
    <div class="topbar__side">
      <button v-if="back" class="icon-btn" type="button" aria-label="返回" @click="goBack">
        <ArrowLeft :size="19" :stroke-width="2.4" />
      </button>
      <slot name="left" />
    </div>

    <div class="topbar__title">
      <BrandMark size="sm" :show-word="false" />
      <span class="topbar__title-text"><slot>{{ title }}</slot></span>
    </div>

    <div class="topbar__side topbar__side--end">
      <slot name="actions" />
      <SoundToggle />
    </div>
  </header>
</template>