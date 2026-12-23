// AI生成
import { defineStore } from "pinia";
import { ref } from "vue";
import { audioEngine } from "@/lib/audio";
import type { SfxName, SfxOptions } from "@/lib/audio";

const STORAGE_KEY = "spot:audio:v1";

interface AudioPrefs {
  music: boolean;
  sfx: boolean;
}

function readPrefs(): AudioPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { music: true, sfx: true };
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      music: typeof parsed.music === "boolean" ? parsed.music : true,
      sfx: typeof parsed.sfx === "boolean" ? parsed.sfx : true
    };
  } catch {
    return { music: true, sfx: true };
  }
}

export const useAudioStore = defineStore("audio", () => {
  const initial = readPrefs();
  const music = ref(initial.music);
  const sfx = ref(initial.sfx);
  const unlocked = ref(false);

  audioEngine.setMusicEnabled(music.value);
  audioEngine.setSfxEnabled(sfx.value);

  function persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ music: music.value, sfx: sfx.value }));
    } catch {
      /* 存储不可用时只在本次会话生效 */
    }
  }

  /** 在用户首次交互（手势）时调用：解锁浏览器音频并启动 BGM。 */
  function unlock(): void {
    if (unlocked.value) return;
    unlocked.value = true;
    audioEngine.setMusicEnabled(music.value);
    audioEngine.setSfxEnabled(sfx.value);
    audioEngine.unlock();
  }

  function toggleMusic(): void {
    music.value = !music.value;
    persist();
    audioEngine.setMusicEnabled(music.value);
    if (music.value) audioEngine.unlock();
  }

  function toggleSfx(): void {
    sfx.value = !sfx.value;
    persist();
    audioEngine.setSfxEnabled(sfx.value);
    if (sfx.value) audioEngine.unlock();
  }

  function playSfx(name: SfxName, options?: SfxOptions): void {
    audioEngine.play(name, options);
  }

  return { music, sfx, unlocked, unlock, toggleMusic, toggleSfx, playSfx };
});
