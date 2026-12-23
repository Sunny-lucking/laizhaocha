// AI生成
import type { SceneDefinition, Spot } from "../types.js";

/** 深夜咖啡馆：暖木、窗外月亮、窗边一只打盹的猫。 */

const spots: Spot[] = [
  { id: "moon", x: 171, y: 191, r: 62 },
  { id: "steam", x: 556, y: 272, r: 64 },
  { id: "painting", x: 845, y: 148, r: 78 },
  { id: "plant", x: 152, y: 540, r: 78 },
  { id: "cat_tail", x: 866, y: 332, r: 62 },
  { id: "lamp", x: 600, y: 158, r: 58 },
  { id: "cherry", x: 741, y: 296, r: 46 },
  { id: "counter_stripe", x: 700, y: 470, r: 96 }
];

function render(side: "left" | "right", diff: ReadonlySet<string>): string {
  const uid = side;
  const on = (id: string): boolean => side === "right" && diff.has(id);
  const moonFill = on("moon") ? "#ffb27a" : "#ffe3a8";
  const moonR = on("moon") ? 44 : 56;
  const lampFill = on("lamp") ? "#ff6b6b" : "#e8a15a";
  const stripeFill = on("counter_stripe") ? "#c99468" : "#7d4c31";
  const steamCount = on("steam") ? 3 : 2;

  return `
  <defs>
    <linearGradient id="cafe-wall-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbf1df" />
      <stop offset="1" stop-color="#eed7b5" />
    </linearGradient>
    <linearGradient id="cafe-night-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1c2a52" />
      <stop offset="1" stop-color="#33497c" />
    </linearGradient>
    <linearGradient id="cafe-counter-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a9714a" />
      <stop offset="1" stop-color="#8a5533" />
    </linearGradient>
  </defs>

  <rect width="1000" height="700" fill="url(#cafe-wall-${uid})" />

  <!-- 地板 -->
  <rect y="522" width="1000" height="178" fill="#cd9265" />
  <g stroke="#b87c4f" stroke-width="3" opacity=".6">
    <line x1="0" y1="584" x2="1000" y2="584" />
    <line x1="0" y1="648" x2="1000" y2="648" />
    <line x1="150" y1="522" x2="105" y2="700" />
    <line x1="360" y1="522" x2="330" y2="700" />
    <line x1="620" y1="522" x2="640" y2="700" />
    <line x1="840" y1="522" x2="880" y2="700" />
  </g>

  <!-- 窗户 -->
  <rect x="58" y="58" width="366" height="330" rx="22" fill="#8a5a3a" />
  <rect x="74" y="74" width="334" height="298" rx="14" fill="url(#cafe-night-${uid})" />
  <g fill="#fff6d8" opacity=".85">
    <circle cx="124" cy="120" r="3" />
    <circle cx="214" cy="104" r="2.4" />
    <circle cx="342" cy="128" r="3.2" />
    <circle cx="308" cy="196" r="2" />
    <circle cx="128" cy="248" r="2.6" />
    <circle cx="252" cy="286" r="2.2" />
  </g>
  <circle cx="171" cy="191" r="${moonR}" fill="${moonFill}" />
  ${on("moon") ? `<path d="M112 214 q34 -18 70 0 q-14 22 -36 22 q-20 0 -34 -22z" fill="#5e6f9e" opacity=".85" />` : ""}
  <g stroke="#8a5a3a" stroke-width="10">
    <line x1="241" y1="74" x2="241" y2="372" />
    <line x1="74" y1="223" x2="408" y2="223" />
  </g>
  <rect x="46" y="386" width="390" height="16" rx="8" fill="#a9714a" />

  <!-- 挂画 -->
  <rect x="768" y="74" width="176" height="148" rx="8" fill="#a9714a" />
  <rect x="782" y="88" width="148" height="120" fill="#f9e8ca" />
  ${
    on("painting")
      ? `<g fill="none" stroke="#5c7fae" stroke-width="7" stroke-linecap="round">
          <path d="M792 168 q18 -16 36 0 t36 0 t36 0 t30 0" />
          <path d="M792 188 q18 -16 36 0 t36 0 t36 0 t30 0" />
        </g>
        <circle cx="902" cy="108" r="12" fill="#f5a15a" />`
      : `<path d="M782 208 L822 140 L852 174 L878 132 L930 208 Z" fill="#7e9a72" />
        <circle cx="902" cy="110" r="12" fill="#f5a15a" />`
  }

  <!-- 吊灯 -->
  <line x1="600" y1="0" x2="600" y2="138" stroke="#5b4030" stroke-width="5" />
  <path d="M556 138 h88 l-16 58 h-56 z" fill="${lampFill}" />
  <circle cx="600" cy="206" r="22" fill="#ffd166" opacity=".28" />
  <circle cx="600" cy="204" r="11" fill="#ffe9a8" />

  <!-- 吧台 -->
  <rect x="424" y="352" width="548" height="28" rx="10" fill="url(#cafe-counter-${uid})" />
  <rect x="436" y="380" width="524" height="190" fill="#8a5533" />
  <rect x="456" y="400" width="484" height="150" rx="12" fill="${stripeFill}" />
  <g fill="#a9714a" opacity="${on("counter_stripe") ? ".35" : ".55"}">
    <rect x="472" y="418" width="452" height="12" rx="6" />
    <rect x="472" y="446" width="452" height="12" rx="6" />
    <rect x="472" y="474" width="452" height="12" rx="6" />
    <rect x="472" y="502" width="452" height="12" rx="6" />
  </g>

  <!-- 咖啡杯 -->
  <ellipse cx="556" cy="352" rx="58" ry="9" fill="#6d4229" opacity=".45" />
  <path d="M518 300 h76 l-8 44 a30 10 0 0 1 -60 0 z" fill="#fffaf0" />
  <ellipse cx="556" cy="300" rx="38" ry="9" fill="#f0e2cc" />
  <ellipse cx="556" cy="303" rx="31" ry="7" fill="#8a4b2c" />
  <path d="M594 314 q26 4 22 20 q-4 14 -24 10" fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" />
  <g fill="none" stroke="#d8c9b4" stroke-width="5" stroke-linecap="round" opacity=".9">
    <path d="M536 286 q-10 -16 2 -30 q10 -12 2 -26" />
    <path d="M560 284 q10 -16 -2 -30 q-10 -12 -2 -26" />
    ${steamCount > 2 ? `<path d="M576 288 q16 -14 6 -28 q-8 -12 0 -24" />` : ""}
  </g>

  <!-- 蛋糕 -->
  <ellipse cx="741" cy="354" rx="72" ry="11" fill="#6d4229" opacity=".45" />
  <rect x="680" y="304" width="122" height="48" rx="8" fill="#f6d9b0" />
  <path d="M680 312 q16 14 32 0 q16 14 32 0 q16 14 32 0 q14 12 26 0 v-14 h-122 z" fill="#fff3e2" />
  <rect x="680" y="332" width="122" height="7" fill="#e3a06a" />
  ${on("cherry") ? `<circle cx="741" cy="296" r="11" fill="#d94141" /><path d="M741 286 q8 -14 20 -16" fill="none" stroke="#5b7a3a" stroke-width="3" />` : ""}

  <!-- 猫 -->
  <ellipse cx="884" cy="336" rx="62" ry="24" fill="#4a3b34" />
  <circle cx="938" cy="318" r="26" fill="#4a3b34" />
  <path d="M920 300 l6 -18 l14 14 z" fill="#4a3b34" />
  <path d="M944 296 l4 -18 l14 12 z" fill="#4a3b34" />
  <circle cx="930" cy="316" r="2.6" fill="#f8e7c9" />
  <circle cx="946" cy="316" r="2.6" fill="#f8e7c9" />
  <path d="M934 326 q6 4 10 0" fill="none" stroke="#f8e7c9" stroke-width="2" stroke-linecap="round" />
  ${
    on("cat_tail")
      ? `<path d="M828 338 q-34 -6 -34 -40 q0 -18 16 -22" fill="none" stroke="#4a3b34" stroke-width="14" stroke-linecap="round" />`
      : `<path d="M828 338 q-46 4 -52 26" fill="none" stroke="#4a3b34" stroke-width="14" stroke-linecap="round" />`
  }

  <!-- 盆栽 -->
  <path d="M124 566 h72 l-9 60 h-54 z" fill="#c9784f" />
  <rect x="118" y="556" width="84" height="14" rx="7" fill="#b96439" />
  <g stroke="#4f7a46" stroke-width="6" fill="none" stroke-linecap="round">
    <path d="M160 556 q-2 -46 -18 -70" />
    <path d="M160 556 q4 -50 22 -66" />
    <path d="M160 556 q0 -36 -4 -52" />
  </g>
  <g fill="#5f9152">
    <ellipse cx="138" cy="484" rx="22" ry="12" transform="rotate(-24 138 484)" />
    <ellipse cx="184" cy="490" rx="22" ry="12" transform="rotate(22 184 490)" />
    <ellipse cx="156" cy="500" rx="18" ry="10" transform="rotate(-6 156 500)" />
    ${on("plant") ? `<ellipse cx="198" cy="530" rx="20" ry="10" transform="rotate(44 198 530)" />` : ""}
  </g>
`;
}

export const cafeScene: SceneDefinition = {
  meta: {
    id: "cafe",
    name: "深夜咖啡馆",
    en: "MIDNIGHT CAFE",
    tagline: "一杯热拿铁，一只打盹的猫",
    accent: "#ff8a5c",
    tint: "#fbf1df"
  },
  spots,
  render
};