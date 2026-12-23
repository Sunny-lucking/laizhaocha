// AI生成
import type { SceneDefinition, Spot } from "../types.js";

/** 森林营地：帐篷、篝火，树林深处有一只鹿。 */

const spots: Spot[] = [
  { id: "moon_shape", x: 822, y: 112, r: 70 },
  { id: "fire_flame", x: 386, y: 496, r: 68 },
  { id: "deer_antler", x: 878, y: 424, r: 58 },
  { id: "fireflies", x: 250, y: 392, r: 108 },
  { id: "tree_extra", x: 512, y: 402, r: 74 },
  { id: "backpack_buckle", x: 156, y: 548, r: 48 },
  { id: "tent_door", x: 648, y: 518, r: 62 },
  { id: "star_bright", x: 122, y: 92, r: 48 }
];

function render(side: "left" | "right", diff: ReadonlySet<string>): string {
  const uid = side;
  const on = (id: string): boolean => side === "right" && diff.has(id);
  const flames = on("fire_flame") ? 3 : 2;
  const doorFill = on("tent_door") ? "#efb46a" : "#2f6d5a";
  const buckleFill = on("backpack_buckle") ? "#ffd166" : "#8d6b4f";
  const antlerBranches = on("deer_antler") ? 3 : 2;
  const fireflyCount = on("fireflies") ? 7 : 4;

  const flies = [
    [188, 386], [236, 348], [292, 402], [330, 330], [210, 300], [276, 448], [152, 336]
  ].slice(0, fireflyCount);

  return `
  <defs>
    <linearGradient id="camp-sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#081a2b" />
      <stop offset=".6" stop-color="#16374a" />
      <stop offset="1" stop-color="#2b5560" />
    </linearGradient>
    <radialGradient id="camp-fire-glow-${uid}">
      <stop offset="0" stop-color="#ffb347" stop-opacity=".45" />
      <stop offset="1" stop-color="#ffb347" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="camp-tent-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3f8f74" />
      <stop offset="1" stop-color="#25614f" />
    </linearGradient>
  </defs>

  <rect width="1000" height="700" fill="url(#camp-sky-${uid})" />

  <g fill="#fff6d8">
    ${[[46, 58, 2.4], [180, 150, 2], [260, 60, 2.6], [350, 130, 2], [420, 56, 2.2], [480, 190, 2], [560, 90, 2.4], [640, 170, 2], [720, 60, 2.6], [900, 240, 2], [950, 120, 2.2], [90, 240, 2]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".85" />`)
      .join("")}
  </g>
  <g transform="translate(122 92)">
    <circle r="${on("star_bright") ? 11 : 5}" fill="#fff3c4" />
    <path d="M0 -22 v-10 M0 22 v10 M-22 0 h-10 M22 0 h10" stroke="#fff3c4" stroke-width="${on("star_bright") ? 3 : 1.5}" stroke-linecap="round" opacity=".8" />
  </g>

  <!-- 月亮 -->
  <g transform="translate(822 112)">
    ${
      on("moon_shape")
        ? `<circle r="52" fill="#ffeab3" /><circle cx="26" cy="-14" r="46" fill="#10233a" /><circle cx="30" cy="-18" r="40" fill="#10233a" opacity=".0" />`
        : `<circle r="52" fill="#ffeab3" /><circle cx="-18" cy="-14" r="9" fill="#e8d199" opacity=".5" /><circle cx="12" cy="18" r="13" fill="#e8d199" opacity=".4" />`
    }
  </g>

  <!-- 远山 -->
  <path d="M0 420 L120 320 L240 420 L360 350 L470 430 L600 360 L720 430 L840 370 L1000 440 L1000 700 L0 700 Z" fill="#173c46" />
  <path d="M0 470 L150 396 L290 470 L420 410 L560 470 L700 404 L860 470 L1000 430 L1000 700 L0 700 Z" fill="#12313c" />

  <!-- 树林 -->
  <g fill="#0d2a31">
    <path d="M60 560 L96 360 L132 560 Z" />
    <path d="M110 560 L150 300 L190 560 Z" />
    <path d="M0 560 L40 400 L80 560 Z" />
    <path d="M900 560 L946 340 L992 560 Z" />
    <path d="M860 560 L890 410 L920 560 Z" />
    ${on("tree_extra") ? `<path d="M470 560 L512 330 L554 560 Z" />` : ""}
  </g>

  <!-- 地面 -->
  <path d="M0 560 q160 -26 340 0 q180 26 360 0 q180 -26 300 4 L1000 700 L0 700 Z" fill="#1d3f36" />
  <ellipse cx="386" cy="556" rx="150" ry="38" fill="#12302a" opacity=".8" />

  <!-- 帐篷 -->
  <g>
    <path d="M500 578 L612 396 L724 578 Z" fill="url(#camp-tent-${uid})" />
    <path d="M500 578 L612 396 L724 578 Z" fill="none" stroke="#3b8a70" stroke-width="6" stroke-linejoin="round" />
    <path d="M612 396 L668 578 L724 578 Z" fill="#2a705c" opacity=".7" />
    <path d="M602 578 L612 470 L658 578 Z" fill="${doorFill}" />
    <path d="M612 396 L612 350" stroke="#9fd3bf" stroke-width="3" />
    <circle cx="612" cy="346" r="6" fill="#ffd166" />
    <path d="M540 540 q30 -46 60 -56" fill="none" stroke="#8fd0b8" stroke-width="3" opacity=".45" />
  </g>

  <!-- 篝火 -->
  <g>
    <circle cx="386" cy="520" r="120" fill="url(#camp-fire-glow-${uid})" />
    <g stroke="#8a5f3c" stroke-width="12" stroke-linecap="round">
      <line x1="346" y1="562" x2="426" y2="546" />
      <line x1="352" y1="544" x2="420" y2="566" />
    </g>
    <g fill="#ff9f43">
      ${Array.from({ length: flames }, (_, index) => {
        const x = 386 + (index - (flames - 1) / 2) * 34;
        const height = index === 0 ? 72 : 58;
        return `<path d="M${x} 548 q-20 -26 -4 -${height} q14 18 20 34 q8 -12 6 -24 q16 26 2 48 z" opacity=".95" />`;
      }).join("")}
    </g>
    <g fill="#ffe08a">
      <path d="M386 548 q-10 -16 0 -34 q12 16 0 34 z" />
      <path d="M366 548 q-8 -12 0 -24 q9 12 0 24 z" opacity=".8" />
    </g>
  </g>

  <!-- 鹿 -->
  <g transform="translate(820 430)">
    <g stroke="#6b4b32" stroke-width="5" stroke-linecap="round" fill="none">
      <path d="M44 6 q-14 -14 -6 -34 M44 6 q18 -6 26 -26" />
      ${antlerBranches > 2 ? `<path d="M38 -28 q-16 -4 -22 -16 M70 -20 q14 -2 20 -12" />` : `<path d="M38 -28 q-16 -4 -22 -16" />`}
    </g>
    <path d="M18 24 q20 -22 44 -4 l10 46 h-52 z" fill="#a9744c" />
    <ellipse cx="62" cy="78" rx="42" ry="26" fill="#a9744c" />
    <g stroke="#8a5c3c" stroke-width="7" stroke-linecap="round">
      <line x1="42" y1="96" x2="42" y2="142" />
      <line x1="58" y1="98" x2="58" y2="142" />
      <line x1="82" y1="96" x2="82" y2="142" />
      <line x1="94" y1="92" x2="94" y2="140" />
    </g>
    <circle cx="56" cy="34" r="3" fill="#2b1a12" />
    <path d="M10 22 q-14 -4 -18 -14" fill="none" stroke="#a9744c" stroke-width="7" stroke-linecap="round" />
    <g fill="#e8cba3" opacity=".85">
      <circle cx="74" cy="72" r="4" />
      <circle cx="88" cy="78" r="3" />
      <circle cx="84" cy="90" r="3.5" />
    </g>
  </g>

  <!-- 背包 -->
  <g transform="translate(108 500)">
    <rect x="4" y="18" width="96" height="84" rx="18" fill="#c9784f" />
    <path d="M4 44 q48 -18 96 0 v-16 q-48 -22 -96 0 z" fill="#b96439" />
    <rect x="12" y="58" width="80" height="10" rx="5" fill="#8d4f2e" opacity=".6" />
    <rect x="40" y="18" width="24" height="16" rx="6" fill="${buckleFill}" />
    <path d="M28 18 q0 -18 12 -18 M76 18 q0 -18 -12 -18" fill="none" stroke="#8d4f2e" stroke-width="5" stroke-linecap="round" />
  </g>

  <!-- 萤火虫 -->
  <g>
    ${flies.map(([x, y]) => `<g><circle cx="${x}" cy="${y}" r="14" fill="#ffe066" opacity=".16" /><circle cx="${x}" cy="${y}" r="4" fill="#ffe98a" /></g>`).join("")}
  </g>
`;
}

export const campScene: SceneDefinition = {
  meta: {
    id: "camp",
    name: "森林营地",
    en: "FOREST CAMP",
    tagline: "篝火噼啪，萤火虫在树影间巡游",
    accent: "#3f8f74",
    tint: "#e5f3ee"
  },
  spots,
  render
};