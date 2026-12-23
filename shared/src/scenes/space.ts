// AI生成
import type { SceneDefinition, Spot } from "../types.js";

/** 深空补给站：火箭、宇航员和一艘不太靠谱的卫星。 */

const spots: Spot[] = [
  { id: "ring_angle", x: 772, y: 214, r: 118 },
  { id: "star_extra", x: 528, y: 82, r: 52 },
  { id: "rocket_window", x: 322, y: 372, r: 52 },
  { id: "helmet_visor", x: 690, y: 466, r: 58 },
  { id: "satellite_dish", x: 496, y: 128, r: 58 },
  { id: "alien_eyes", x: 866, y: 522, r: 52 },
  { id: "crater", x: 500, y: 622, r: 62 },
  { id: "planet_color", x: 168, y: 150, r: 84 }
];

function render(side: "left" | "right", diff: ReadonlySet<string>): string {
  const uid = side;
  const on = (id: string): boolean => side === "right" && diff.has(id);
  const planetFill = on("planet_color") ? "#ff8fb8" : "#63d3c4";
  const windowFill = on("rocket_window") ? "#ffd166" : "#8fe3ff";
  const ringRotation = on("ring_angle") ? 12 : -18;
  const craters = on("crater") ? 3 : 2;
  const eyes = on("alien_eyes") ? 3 : 2;

  const stars = [
    [60, 60, 2.5], [120, 240, 2], [210, 60, 3], [300, 120, 2],
    [340, 240, 2.4], [420, 40, 2], [470, 250, 2.6], [560, 210, 2],
    [640, 60, 2.4], [700, 140, 2], [860, 60, 3], [920, 160, 2.2],
    [960, 300, 2.6], [60, 420, 2], [110, 520, 2.4], [820, 660, 2.2],
    [400, 660, 2], [950, 470, 2]
  ];

  return `
  <defs>
    <linearGradient id="space-bg-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0c0a26" />
      <stop offset=".55" stop-color="#241443" />
      <stop offset="1" stop-color="#3a1c4e" />
    </linearGradient>
    <linearGradient id="planet-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${planetFill}" />
      <stop offset="1" stop-color="${on("planet_color") ? "#b85d8c" : "#2b8c94"}" />
    </linearGradient>
    <radialGradient id="glow-${uid}">
      <stop offset="0" stop-color="#ffe9a8" stop-opacity=".35" />
      <stop offset="1" stop-color="#ffe9a8" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="rocket-body-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f5f2ea" />
      <stop offset="1" stop-color="#cfc8bb" />
    </linearGradient>
  </defs>

  <rect width="1000" height="700" fill="url(#space-bg-${uid})" />
  <g fill="#fff6e0">
    ${stars.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".85" />`).join("")}
  </g>
  ${on("star_extra") ? `<g><circle cx="528" cy="82" r="6" fill="#fff6e0" /><path d="M528 62 v-12 M528 114 v12 M508 82 h-12 M568 82 h12" stroke="#fff6e0" stroke-width="3" stroke-linecap="round" /></g>` : ""}

  <!-- 小行星 -->
  <g>
    <circle cx="168" cy="150" r="72" fill="url(#planet-${uid})" />
    <ellipse cx="146" cy="128" rx="18" ry="12" fill="#ffffff" opacity=".28" />
    <circle cx="196" cy="176" r="12" fill="#000000" opacity=".16" />
    <circle cx="140" cy="182" r="8" fill="#000000" opacity=".16" />
  </g>

  <!-- 带环大行星 -->
  <g transform="translate(772 214)">
    <circle r="126" fill="#ff9f68" />
    <circle r="126" fill="url(#glow-${uid})" opacity=".3" />
    <path d="M-96 -66 q96 -22 178 24" fill="none" stroke="#ffd2b0" stroke-width="10" opacity=".5" stroke-linecap="round" />
    <path d="M-74 62 q84 30 150 -12" fill="none" stroke="#e8804f" stroke-width="12" opacity=".55" stroke-linecap="round" />
    <g transform="rotate(${ringRotation})">
      <ellipse rx="196" ry="42" fill="none" stroke="#ffd9c2" stroke-width="15" opacity=".8" />
      <ellipse rx="196" ry="42" fill="none" stroke="#ffb184" stroke-width="5" opacity=".7" />
    </g>
  </g>

  <!-- 卫星 -->
  <g transform="translate(430 82)">
    <rect x="40" y="30" width="64" height="48" rx="8" fill="#c9cfd8" />
    <rect x="20" y="38" width="46" height="26" rx="4" fill="#6f8cff" stroke="#9fb3ff" stroke-width="3" />
    <rect x="52" y="48" width="34" height="4" fill="#9fb3ff" opacity=".8" />
    <g stroke="#9fb3ff" stroke-width="2" opacity=".7">
      <line x1="24" y1="43" x2="24" y2="59" />
      <line x1="34" y1="43" x2="34" y2="59" />
      <line x1="44" y1="43" x2="44" y2="59" />
      <line x1="54" y1="43" x2="54" y2="59" />
    </g>
    <g transform="${on("satellite_dish") ? "translate(72 26) rotate(-40)" : "translate(72 26) rotate(-90)"}">
      <ellipse cx="0" cy="0" rx="26" ry="12" fill="${on("satellite_dish") ? "#ffb347" : "#e3e8ef"}" stroke="${on("satellite_dish") ? "#c97a2b" : "#b9c2cd"}" stroke-width="2" />
      <line x1="0" y1="0" x2="0" y2="26" stroke="${on("satellite_dish") ? "#ffb347" : "#c9cfd8"}" stroke-width="4" />
    </g>
    <circle cx="72" cy="60" r="4" fill="#ff6b6b" />
  </g>

  <!-- 火箭 -->
  <g transform="translate(248 250)">
    <path d="M74 0 q46 62 46 150 v106 h-92 v-106 q0 -88 46 -150 z" fill="url(#rocket-body-${uid})" />
    <path d="M28 176 q-34 30 -34 74 l34 -14 z" fill="#ff6b6b" />
    <path d="M120 176 q34 30 34 74 l-34 -14 z" fill="#ff6b6b" />
    <rect x="58" y="196" width="32" height="60" rx="10" fill="#e25b5b" opacity=".35" />
    <circle cx="74" cy="120" r="26" fill="${windowFill}" />
    <circle cx="74" cy="120" r="26" fill="none" stroke="#a9b4c0" stroke-width="7" />
    <path d="M62 108 q10 -8 24 0" fill="none" stroke="#fff" stroke-width="4" opacity=".7" />
    <path d="M54 256 h40 q-8 34 -20 48 q-12 -14 -20 -48 z" fill="#ffb347" />
    <path d="M62 256 h24 q-5 22 -12 30 q-7 -8 -12 -30 z" fill="#ffe08a" />
  </g>

  <!-- 宇航员 -->
  <g transform="translate(640 400)">
    <g fill="#e8edf3">
      <circle cx="52" cy="64" r="40" />
      <rect x="26" y="98" width="52" height="66" rx="24" />
      <rect x="6" y="106" width="22" height="52" rx="11" transform="rotate(18 6 106)" />
      <rect x="78" y="106" width="22" height="52" rx="11" transform="rotate(-24 78 106)" />
      <rect x="30" y="156" width="20" height="48" rx="10" transform="rotate(10 30 156)" />
      <rect x="58" y="158" width="20" height="50" rx="10" transform="rotate(-12 58 158)" />
    </g>
    <circle cx="52" cy="60" r="34" fill="${on("helmet_visor") ? "#ffd166" : "#22314a"}" />
    <circle cx="52" cy="60" r="34" fill="none" stroke="#e8edf3" stroke-width="8" />
    ${on("helmet_visor") ? `<path d="M22 44 q26 -18 52 2" fill="none" stroke="#fff6e0" stroke-width="5" stroke-linecap="round" opacity=".95" />` : ""}
    <rect x="40" y="100" width="26" height="20" rx="8" fill="#ff6b6b" opacity=".85" />
    <circle cx="104" cy="64" r="18" fill="#ff6b6b" opacity=".9" />
    <path d="M104 64 l-22 -14" stroke="#ffb347" stroke-width="4" stroke-linecap="round" />
  </g>

  <!-- 外星人 -->
  <g transform="translate(840 470)">
    <ellipse cx="30" cy="94" rx="40" ry="10" fill="#120e2b" opacity=".4" />
    <path d="M8 34 q22 -34 44 0 v56 q-22 18 -44 0 z" fill="#7ed957" />
    <ellipse cx="22" cy="26" rx="4" ry="${on("alien_eyes") ? 9 : 11}" fill="#1a2b12" />
    <ellipse cx="38" cy="26" rx="4" ry="${on("alien_eyes") ? 9 : 11}" fill="#1a2b12" />
    ${on("alien_eyes") ? `<ellipse cx="30" cy="12" rx="4" ry="8" fill="#1a2b12" />` : ""}
    <path d="M18 54 q12 8 24 0" fill="none" stroke="#2f5e22" stroke-width="3" stroke-linecap="round" />
    <line x1="20" y1="0" x2="12" y2="-16" stroke="#7ed957" stroke-width="4" stroke-linecap="round" />
    <line x1="40" y1="0" x2="48" y2="-16" stroke="#7ed957" stroke-width="4" stroke-linecap="round" />
    <circle cx="12" cy="-18" r="5" fill="#ffe066" />
    <circle cx="48" cy="-18" r="5" fill="#ffe066" />
  </g>

  <!-- 陨石 -->
  <g>
    <path d="M400 660 q10 -52 56 -62 q46 -12 92 8 q40 20 50 58 z" fill="#6b5b7a" />
    <path d="M400 660 q10 -52 56 -62 q46 -12 92 8 q40 20 50 58 z" fill="none" stroke="#8d7a9e" stroke-width="6" />
    <circle cx="458" cy="634" r="12" fill="#3e3350" opacity=".75" />
    <circle cx="524" cy="642" r="9" fill="#3e3350" opacity=".75" />
    ${craters > 2 ? `<circle cx="552" cy="612" r="7" fill="#3e3350" opacity=".75" />` : ""}
  </g>
`;
}

export const spaceScene: SceneDefinition = {
  meta: {
    id: "space",
    name: "深空补给站",
    en: "DEEP SPACE DEPOT",
    tagline: "星光、火箭，和一位找不到路的宇航员",
    accent: "#8b7bf7",
    tint: "#ebe8fb"
  },
  spots,
  render
};