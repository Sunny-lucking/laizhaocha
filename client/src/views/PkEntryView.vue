<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowRight, DoorOpen, Loader2, Swords, Users } from "@lucide/vue";
import { AuthButton, useAuthStore } from "@peigexing/auth-kit/vue";
import TopBar from "@/components/TopBar.vue";
import { usePkStore } from "@/stores/pk";
import { useUiStore } from "@/stores/ui";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const pk = usePkStore();
const ui = useUiStore();

const NICK_KEY = "spot:pk:nickname";
const nickname = ref(localStorage.getItem(NICK_KEY) ?? "");
const code = ref("");
const nicknameInput = ref<HTMLInputElement | null>(null);
const error = ref("");
const creating = ref(false);
const joining = ref(false);
const resuming = ref(false);

// 已登录自动填昵称（最多 10 字），未登录由用户自行输入；登录后仍可手动修改
watch(
  () => auth.user,
  (user) => {
    if (user) nickname.value = user.name.slice(0, 10);
  },
  { immediate: true }
);

// 按钮不因未填昵称/房间码而置灰：点击后再校验并提示，避免用户误以为点不了
const canCreate = computed(() => !creating.value && !joining.value);
const canJoin = computed(() => !creating.value && !joining.value);

function remember(): void {
  try {
    localStorage.setItem(NICK_KEY, nickname.value.trim());
  } catch {
    /* ignore */
  }
}

async function createRoom(): Promise<void> {
  error.value = "";
  if (!nickname.value.trim()) {
    error.value = "先给自己起个名字";
    nicknameInput.value?.focus();
    return;
  }
  creating.value = true;
  const result = await pk.createRoom(nickname.value.trim());
  creating.value = false;
  if (!result.ok) {
    error.value = result.error.message;
    return;
  }
  remember();
  void router.push(`/pk/room/${result.data.code}`);
}

async function joinRoom(): Promise<void> {
  error.value = "";
  if (!nickname.value.trim()) {
    error.value = "先给自己起个名字";
    nicknameInput.value?.focus();
    return;
  }
  if (!/^\d{4}$/.test(code.value.trim())) {
    error.value = "房间码是 4 位数字";
    return;
  }
  joining.value = true;
  const result = await pk.joinRoom(code.value.trim(), nickname.value.trim());
  joining.value = false;
  if (!result.ok) {
    error.value = result.error.message;
    return;
  }
  remember();
  void router.push(`/pk/room/${result.data.code}`);
}

async function resume(): Promise<void> {
  resuming.value = true;
  const ok = await pk.rejoin();
  resuming.value = false;
  if (ok && pk.room) void router.push(`/pk/room/${pk.room.code}`);
  else ui.toast("上次的房间已经解散了", "cream", 2000);
}

onMounted(() => {
  const fromLink = String(route.query.code ?? "").trim();
  if (/^[0-9]{4}$/.test(fromLink)) {
    code.value = fromLink;
    ui.toast(`已自动填入房间号 ${fromLink}`, "cream", 2200);
    window.setTimeout(() => nicknameInput.value?.focus(), 260);
  }
  if (!pk.connected) ui.toast("正在连接对战服务器…", "cream", 1600);
});
</script>

<template>
  <main class="page">
    <TopBar title="多人 PK" back-to="/">
      <template #actions>
        <AuthButton />
      </template>
    </TopBar>

    <section class="intro">
      <p class="intro__eyebrow"><Swords :size="12" /> 2–4 PLAYERS</p>
      <h1 class="intro__title">同一张图<br />看谁<em>先找到</em></h1>
      <p class="intro__sub">
        3 回合，每回合 75 秒。2–4 人同场抢分，先点先得；点错扣一条命。
      </p>
    </section>

    <section v-if="pk.session && !pk.room" class="resume">
      <div>
        <b>上次的房间 {{ pk.session.code }}</b>
        <span>还在对局中？可以回到原来的座位</span>
      </div>
      <button class="btn btn--sm btn--cream" type="button" :disabled="resuming" @click="resume">
        <Loader2 v-if="resuming" :size="14" class="spin" />
        <DoorOpen v-else :size="14" />
        继续
      </button>
    </section>

    <section class="panel">
      <label class="field">
        <span class="field__label">昵称</span>
        <input
          ref="nicknameInput"
          v-model="nickname"
          class="input"
          type="text"
          maxlength="10"
          placeholder="例如：小火眼"
          autocomplete="nickname"
        />
      </label>

      <div class="panel__grid">
        <button class="action action--create" type="button" :disabled="!canCreate" @click="createRoom">
          <span class="action__icon"><Users :size="20" :stroke-width="1.9" /></span>
          <span class="action__body">
            <b>创建房间</b>
            <span>生成 4 位房间码，最多 4 人同场</span>
          </span>
          <Loader2 v-if="creating" :size="16" class="spin" />
          <ArrowRight v-else :size="16" />
        </button>

        <div class="action action--join">
          <span class="action__icon"><DoorOpen :size="20" :stroke-width="1.9" /></span>
          <div class="action__body action__body--join">
            <b>加入房间</b>
            <input
              v-model="code"
              class="code-input"
              type="text"
              inputmode="numeric"
              maxlength="4"
              placeholder="输入 4 位房间码"
              @keyup.enter="joinRoom"
            />
          </div>
          <button
            class="mini-go"
            type="button"
            :disabled="!canJoin"
            aria-label="加入房间"
            @click="joinRoom"
          >
            <Loader2 v-if="joining" :size="15" class="spin" />
            <ArrowRight v-else :size="16" />
          </button>
        </div>
      </div>

      <p v-if="error" class="error">{{ error }}</p>
    </section>

    <section class="rules">
      <h2>对局规则</h2>
      <div class="rules__grid">
        <div><span>人数</span><b>2–4 人</b></div>
        <div><span>回合</span><b>3 局</b></div>
        <div><span>每回合</span><b>75 秒</b></div>
        <div><span>生命</span><b>3 条</b></div>
      </div>
      <div class="rules__grid rules__grid--two">
        <div><span>差异（按人数）</span><b>5–7 处</b></div>
        <div><span>每人标记色</span><b>4 色区分</b></div>
      </div>
      <ul>
        <li>2–4 人同场抢分，先点先得。</li>
        <li>每找到一处 +100 分，差异归先点到的人。</li>
        <li>2 人 5 处、3 人 6 处、4 人 7 处，人越多差异越多。</li>
        <li>点错扣一条命，并锁定 1.6 秒；本回合命耗尽只能看。</li>
        <li>回合得分高者额外 +150，三回合总分定胜负。</li>
      </ul>
    </section>

    <p class="conn">
      <span class="conn__dot" :class="{ 'is-on': pk.connected }" />
      {{ pk.connected ? "对战服务器已连接" : "正在连接对战服务器…" }}
    </p>
  </main>
</template>

<style scoped>
.intro {
  padding-top: 12px;
}

.intro__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--coral);
}

.intro__title {
  margin-top: 8px;
  font-size: clamp(30px, 8.6vw, 40px);
  font-weight: 900;
  line-height: 1.12;
  letter-spacing: -0.04em;
}

.intro__title em {
  font-style: normal;
  color: var(--coral);
}

.intro__sub {
  margin-top: 10px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--muted);
}

.resume {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding: 12px 13px;
  background: var(--coral-soft);
  border: 1px solid rgba(255, 43, 78, 0.24);
  border-radius: var(--r-md);
}

.resume b {
  display: block;
  font-size: 13px;
}

.resume span {
  display: block;
  margin-top: 2px;
  font-size: 10.5px;
  color: var(--muted);
}

.panel {
  margin-top: 18px;
  padding: 16px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow);
}

.panel__grid {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}

.action {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 13px;
  text-align: left;
  background: var(--paper-warm);
  border: 1.5px solid var(--line);
  border-radius: var(--r-md);
  transition: border-color 0.15s ease, background 0.15s ease;
}

.action:disabled {
  opacity: 0.55;
}

.action--create:hover:not(:disabled) {
  border-color: var(--coral);
  background: var(--coral-soft);
}

.action--join:hover:not(:disabled) {
  border-color: var(--lime);
  background: rgba(22, 163, 74, 0.06);
}

.action__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 12px;
}

.action--create .action__icon {
  color: var(--coral);
  background: var(--coral-soft);
}

.action--join .action__icon {
  color: var(--lime);
  background: rgba(22, 163, 74, 0.1);
}

.action__body {
  display: grid;
  gap: 3px;
  flex: 1;
  min-width: 0;
}

.action__body b {
  font-size: 14px;
  font-weight: 800;
}

.action__body span {
  font-size: 10.5px;
  color: var(--muted);
}

.action__body--join {
  gap: 6px;
}

.code-input {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.18em;
  background: #fff;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  outline: none;
}

.code-input:focus {
  border-color: var(--lime);
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.12);
}

.mini-go {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  color: #fff;
  background: var(--lime);
  border-radius: 50%;
}

.mini-go:disabled {
  background: var(--line-strong);
}

.error {
  margin-top: 11px;
  padding: 8px 11px;
  font-size: 12px;
  color: var(--coral-deep);
  background: var(--coral-soft);
  border-radius: 8px;
}

.rules {
  margin-top: 18px;
  padding: 16px;
  background: var(--paper-warm);
  border: 1px dashed var(--line-strong);
  border-radius: var(--r-lg);
}

.rules h2 {
  font-size: 15px;
  font-weight: 900;
  letter-spacing: -0.02em;
}

.rules__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-top: 11px;
}

.rules__grid--two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 6px;
}

.rules__grid div {
  padding: 8px 4px;
  text-align: center;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 9px;
}

.rules__grid span {
  display: block;
  font-size: 9.5px;
  color: var(--muted);
}

.rules__grid b {
  display: block;
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 800;
}

.rules ul {
  display: grid;
  gap: 6px;
  margin-top: 12px;
}

.rules li {
  position: relative;
  padding-left: 14px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-2);
}

.rules li::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 7px;
  width: 4px;
  height: 4px;
  background: var(--coral);
  border-radius: 50%;
}

.conn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 16px;
  font-size: 10.5px;
  color: var(--muted);
}

.conn__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--line-strong);
}

.conn__dot.is-on {
  background: var(--lime);
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.14);
}

.spin {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>