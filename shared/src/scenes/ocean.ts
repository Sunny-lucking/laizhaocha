// AI生成
import type { SceneDefinition, Spot } from "../types.js";

/** 珊瑚海湾：海龟、小丑鱼与潜水员的一天。 */

const spots: Spot[] = [
  { id: "fish_stripe", x: 246, y: 196, r: 78 },
  { id: "bubbles", x: 404, y: 152, r: 92 },
  { id: "coral_branch", x: 168, y: 474, r: 96 },
  { id: "jelly_tentacle", x: 842, y: 300, r: 96 },
  { id: "turtle_fin", x: 466, y: 392, r: 74 },
  { id: "seaweed", x: 362, y: 520, r: 74 },
  { id: "star_color", x: 722, y: 612, r: 58 },
  { id: "diver_light", x: 862, y: 470, r: 62 }
];

function render(side: "left" | "right", diff: ReadonlySet<string>): string {
  const uid = side;
  const on = (id: string): boolean => side === "right" && diff.has(id);
  const starFill = on("star_color") ? "#ff8fb8" : "#ffb347";
  const tentacles = on("jelly_tentacle") ? 5 : 3;
  const bubbles = on("bubbles") ? 7 : 4;
  const stripeCount = on("fish_stripe") ? 3 : 2;
  const finScale = on("turtle_fin") ? 1.3 : 1;

  const bubbleDots = [
    [372, 96, 12],
    [420, 132, 8],
    [388, 176, 6],
    [438, 196, 10],
    [356, 148, 5],
    [452, 96, 7],
    [402, 62, 9]
  ].slice(0, bubbles);

  return `
  <defs>
    <linearGradient id="ocean-bg-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d3c66" />
      <stop offset=".55" stop-color="#1b6f95" />
      <stop offset="1" stop-color="#37a0b4" />
    </linearGradient>
    <linearGradient id="jelly-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c9b6ff" stop-opacity=".95" />
      <stop offset="1" stop-color="#8f7bff" stop-opacity=".5" />
    </linearGradient>
    <linearGradient id="turtle-shell-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5b8f5a" />
      <stop offset="1" stop-color="#2f6444" />
    </linearGradient>
  </defs>

  <rect width="1000" height="700" fill="url(#ocean-bg-${uid})" />

  <!-- 水面光束 -->
  <g fill="#dff6ff" opacity=".1">
    <polygon points="120,0 220,0 460,700 300,700" />
    <polygon points="380,0 460,0 700,700 600,700" />
    <polygon points="720,0 780,0 900,700 830,700" />
  </g>

  <!-- 沙底 -->
  <path d="M0 566 C130 540 260 602 420 574 C560 550 700 608 860 574 C920 560 970 570 1000 558 L1000 700 L0 700 Z" fill="#d9b981" />
  <path d="M0 604 C150 586 300 632 470 612 C640 592 800 638 1000 600 L1000 700 L0 700 Z" fill="#e8cf9d" />

  <!-- 珊瑚 -->
  <g fill="none" stroke="#e8745c" stroke-width="15" stroke-linecap="round">
    <path d="M150 566 q-6 -60 18 -104" />
    <path d="M158 500 q-42 -12 -48 -56" />
    <path d="M162 492 q34 -22 26 -62" />
    ${on("coral_branch") ? `<path d="M154 528 q-40 4 -52 -22" />` : ""}
  </g>
  <g fill="#ff9f7a">
    <circle cx="102" cy="440" r="12" />
    <circle cx="188" cy="426" r="12" />
    <circle cx="150" cy="458" r="9" />
    ${on("coral_branch") ? `<circle cx="100" cy="506" r="10" />` : ""}
  </g>
  <path d="M236 566 q-10 -48 8 -80 q16 -28 4 -52" fill="none" stroke="#ef9a5c" stroke-width="11" stroke-linecap="round" />
  <path d="M252 566 q12 -54 -6 -92" fill="none" stroke="#f7b27a" stroke-width="9" stroke-linecap="round" />

  <!-- 海草 -->
  <g fill="none" stroke="#3f9a6a" stroke-width="10" stroke-linecap="round">
    <path d="M344 570 q-18 -42 6 -76 q16 -24 2 -48" />
    <path d="M378 572 q16 -36 -2 -66 q-14 -22 0 -42" />
    ${on("seaweed") ? `<path d="M406 570 q-12 -30 4 -56 q10 -18 0 -32" stroke-width="8" />` : ""}
  </g>

  <!-- 气泡 -->
  <g fill="none" stroke="#cdf1ff" stroke-width="2.5" opacity=".8">
    ${bubbleDots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" />`).join("")}
  </g>

  <!-- 小丑鱼群 -->
  <g transform="translate(196 176)">
    <ellipse cx="60" cy="24" rx="58" ry="38" fill="#ff8a3d" />
    <path d="M4 24 l-34 -22 v44 z" fill="#ff6f2c" />
    <path d="M4 24 l-34 -22 v44 z" fill="#ff6f2c" transform="translate(-6 0)" opacity=".5" />
    <ellipse cx="98" cy="12" rx="9" ry="9" fill="#fff6e2" />
    <circle cx="100" cy="12" r="4" fill="#252525" />
    <g fill="#fff8ec">
      ${Array.from({ length: stripeCount }, (_, index) => `<rect x="${34 + index * 24}" y="2" width="11" height="46" rx="5" />`).join("")}
    </g>
    <path d="M56 6 q10 -12 22 -8" fill="none" stroke="#ffb27a" stroke-width="4" stroke-linecap="round" />
  </g>
  <g transform="translate(60 262) scale(.62)">
    <ellipse cx="60" cy="24" rx="58" ry="38" fill="#ffa15c" />
    <path d="M4 24 l-34 -22 v44 z" fill="#ff8a3d" />
    <ellipse cx="98" cy="12" rx="9" ry="9" fill="#fff6e2" />
    <circle cx="100" cy="12" r="4" fill="#252525" />
    <g fill="#fff8ec"><rect x="36" y="2" width="10" height="46" rx="5" /><rect x="62" y="2" width="10" height="46" rx="5" /></g>
  </g>
  <g transform="translate(468 84) scale(.5)">
    <ellipse cx="60" cy="24" rx="58" ry="38" fill="#ff8a3d" />
    <path d="M4 24 l-34 -22 v44 z" fill="#ff6f2c" />
    <ellipse cx="98" cy="12" rx="9" ry="9" fill="#fff6e2" />
    <circle cx="100" cy="12" r="4" fill="#252525" />
    <g fill="#fff8ec"><rect x="36" y="2" width="10" height="46" rx="5" /><rect x="62" y="2" width="10" height="46" rx="5" /></g>
  </g>

  <!-- 海龟 -->
  <g>
    <ellipse cx="556" cy="352" rx="118" ry="78" fill="url(#turtle-shell-${uid})" />
    <ellipse cx="556" cy="348" rx="86" ry="56" fill="#7aaa72" opacity=".7" />
    <g fill="#3c7350" opacity=".85">
      <circle cx="556" cy="318" r="15" />
      <circle cx="588" cy="348" r="15" />
      <circle cx="556" cy="378" r="15" />
      <circle cx="524" cy="348" r="15" />
      <circle cx="556" cy="348" r="11" />
    </g>
    <g fill="#6f9f66">
      <circle cx="682" cy="330" r="34" />
      <ellipse cx="600" cy="424" rx="${44 * finScale}" ry="${22 * finScale}" transform="rotate(-18 600 424)" />
      <ellipse cx="460" cy="330" rx="${40 * finScale}" ry="${20 * finScale}" transform="rotate(28 460 330)" />
    </g>
    <circle cx="700" cy="322" r="5" fill="#1d2b26" />
    <path d="M706 340 q10 6 18 0" fill="none" stroke="#2f4a3a" stroke-width="3" stroke-linecap="round" />
  </g>

  <!-- 水母 -->
  <g transform="translate(800 150)">
    <path d="M-62 60 q0 -72 62 -72 q62 0 62 72 q-28 -12 -46 0 q-18 14 -32 0 q-18 -12 -46 0 z" fill="url(#jelly-${uid})" />
    <path d="M-46 64 q0 -48 46 -48 q46 0 46 48" fill="none" stroke="#fff1ff" stroke-width="2.5" opacity=".6" />
    <g fill="none" stroke="#bda6ff" stroke-width="5" stroke-linecap="round" opacity=".9">
      ${Array.from({ length: tentacles }, (_, index) => {
        const x = -42 + index * (84 / Math.max(1, tentacles - 1));
        return `<path d="M${x} 62 q${index % 2 === 0 ? -14 : 14} 46 ${index % 2 === 0 ? 8 : -8} 84" />`;
      }).join("")}
    </g>
  </g>

  <!-- 海星 -->
  <g transform="translate(722 612)">
    <polygon points="0,-42 12,-14 42,-10 18,10 24,40 0,24 -24,40 -18,10 -42,-10 -12,-14" fill="${starFill}" stroke="#d98a33" stroke-width="3" />
    <circle cx="0" cy="4" r="5" fill="#ffe9c9" opacity=".8" />
  </g>

  <!-- 潜水员 -->
  <g transform="translate(820 400)">
    <ellipse cx="70" cy="180" rx="70" ry="14" fill="#1b5273" opacity=".35" />
    <rect x="34" y="60" width="66" height="100" rx="24" fill="#2f6f8f" />
    <rect x="18" y="66" width="18" height="64" rx="9" fill="#94a9b8" />
    <circle cx="66" cy="40" r="34" fill="#cfe6ec" />
    <circle cx="66" cy="40" r="34" fill="none" stroke="#e9f6f9" stroke-width="7" />
    <path d="M52 30 q18 -12 34 2" fill="none" stroke="#fff" stroke-width="4" opacity=".7" />
    <g fill="#1f4457">
      <rect x="34" y="150" width="20" height="56" rx="10" />
      <rect x="76" y="150" width="20" height="56" rx="10" />
    </g>
    <circle cx="66" cy="82" r="7" fill="#f2c14e" />
    ${
      on("diver_light")
        ? `<polygon points="14,52 -60,18 -60,88" fill="#ffe9a8" opacity=".55" />
           <circle cx="18" cy="52" r="9" fill="#fff3c4" />`
        : `<circle cx="18" cy="52" r="9" fill="#5f7d8c" />`
    }
  </g>
`;
}

export const oceanScene: SceneDefinition = {
  meta: {
    id: "ocean",
    name: "珊瑚海湾",
    en: "CORAL BAY",
    tagline: "海龟慢游，气泡一路上升",
    accent: "#2f9eaa",
    tint: "#dff2f6"
  },
  spots,
  render
};