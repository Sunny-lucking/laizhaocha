// AI生成
import { pick } from "./rng.js";
import type { LevelData, SceneDefinition, SceneId, SoloStage, Spot } from "./types.js";
import { cafeScene } from "./scenes/cafe.js";
import { oceanScene } from "./scenes/ocean.js";
import { spaceScene } from "./scenes/space.js";
import { campScene } from "./scenes/camp.js";

export const SCENES: Record<SceneId, SceneDefinition> = {
  cafe: cafeScene,
  ocean: oceanScene,
  space: spaceScene,
  camp: campScene
};

export const SCENE_IDS = Object.keys(SCENES) as SceneId[];

export function getScene(sceneId: SceneId): SceneDefinition {
  return SCENES[sceneId];
}

/** 单人闯关关卡表：四个场景轮换，种子固定，保证每关可复现。 */
export const SOLO_STAGES: SoloStage[] = [
  { id: "s01", name: "深夜咖啡馆", sceneId: "cafe", seed: 1201, hint: "先看窗外，再看猫的尾巴" },
  { id: "s02", name: "珊瑚海湾", sceneId: "ocean", seed: 1711, hint: "气泡、条纹、脚蹼都值得盯一眼" },
  { id: "s03", name: "深空补给站", sceneId: "space", seed: 1907, hint: "舷窗、金色头盔、卫星天线，还有小行星和星星" },
  { id: "s04", name: "森林营地", sceneId: "camp", seed: 2213, hint: "数一数火苗和萤火虫" },
  { id: "s05", name: "夜班咖啡馆", sceneId: "cafe", seed: 3301, hint: "熟客也会看走眼，慢一点" },
  { id: "s06", name: "深潜海湾", sceneId: "ocean", seed: 4417, hint: "海草与触手最容易混过去" },
  { id: "s07", name: "补给站走廊", sceneId: "space", seed: 5021, hint: "外星人的眼睛有几只？" },
  { id: "s08", name: "末班营地", sceneId: "camp", seed: 6103, hint: "别眨眼，细节都藏在暗处" },
  { id: "s09", name: "清晨咖啡馆", sceneId: "cafe", seed: 7121, hint: "晨光正好，杯子与杯子别数错" },
  { id: "s10", name: "月光海湾", sceneId: "ocean", seed: 7621, hint: "月光下气泡最容易混过去" },
  { id: "s11", name: "无人补给站", sceneId: "space", seed: 8117, hint: "失重走廊里，外星人的眼睛有几只" },
  { id: "s12", name: "篝火营地", sceneId: "camp", seed: 8623, hint: "火苗和萤火虫都别眨眼" },
  { id: "s13", name: "雨夜咖啡馆", sceneId: "cafe", seed: 9203, hint: "窗外的雨，和猫尾巴的方向" },
  { id: "s14", name: "暗礁海湾", sceneId: "ocean", seed: 9701, hint: "条纹、脚蹼、海草，一处都别漏" },
  { id: "s15", name: "深空机库", sceneId: "space", seed: 10103, hint: "火箭窗户和行星环又开始调皮" },
  { id: "s16", name: "星空营地", sceneId: "camp", seed: 10607, hint: "数一数，星星和树梢上的细节" },
  { id: "s17", name: "午后咖啡馆", sceneId: "cafe", seed: 11213, hint: "午后阳光里，画框也在悄悄变化" },
  { id: "s18", name: "潮汐海湾", sceneId: "ocean", seed: 11717, hint: "潮水退去，异样全露出来了" },
  { id: "s19", name: "星际走廊", sceneId: "space", seed: 12101, hint: "倒数第二站，外星人藏得很深" },
  { id: "s20", name: "黎明营地", sceneId: "camp", seed: 12613, hint: "天快亮了，最后五处别错过" },
  { id: "s21", name: "黄昏咖啡馆", sceneId: "cafe", seed: 13395, hint: "画框、绿植和猫尾巴都别放过" },
  { id: "s22", name: "浅滩海湾", sceneId: "ocean", seed: 13806, hint: "水母触手、海草和珊瑚枝" },
  { id: "s23", name: "轨道补给站", sceneId: "space", seed: 14234, hint: "舷窗、头盔和行星环的角度" },
  { id: "s24", name: "林间营地", sceneId: "camp", seed: 14679, hint: "帐篷门、鹿角和背包扣" },
  { id: "s25", name: "街角咖啡馆", sceneId: "cafe", seed: 15141, hint: "樱桃、台灯与窗外月亮" },
  { id: "s26", name: "沉船海湾", sceneId: "ocean", seed: 15620, hint: "鱼纹、气泡和水母触手" },
  { id: "s27", name: "外星实验室", sceneId: "space", seed: 16116, hint: "外星人的眼睛在暗处" },
  { id: "s28", name: "溪边营地", sceneId: "camp", seed: 16629, hint: "火苗、鹿角和萤火虫" },
  { id: "s29", name: "雪夜咖啡馆", sceneId: "cafe", seed: 17159, hint: "热气、画框和樱桃，细节在灯下" },
  { id: "s30", name: "蔚蓝海湾", sceneId: "ocean", seed: 17706, hint: "海龟脚蹼和潜水灯的光" },
  { id: "s31", name: "星际货舱", sceneId: "space", seed: 18270, hint: "卫星天线和岩石坑" },
  { id: "s32", name: "雪松营地", sceneId: "camp", seed: 18851, hint: "树梢、月亮与鹿角" },
  { id: "s33", name: "露台咖啡馆", sceneId: "cafe", seed: 19486, hint: "吧台条纹、樱桃与画框" },
  { id: "s34", name: "星沙海湾", sceneId: "ocean", seed: 20101, hint: "海星颜色和水母触手" },
  { id: "s35", name: "引力机库", sceneId: "space", seed: 20733, hint: "行星颜色和卫星天线" },
  { id: "s36", name: "山谷营地", sceneId: "camp", seed: 21382, hint: "背包扣和树梢多出来的枝" },
  { id: "s37", name: "旧书店咖啡馆", sceneId: "cafe", seed: 22048, hint: "台灯、绿植、吧台，慢慢看" },
  { id: "s38", name: "潮声海湾", sceneId: "ocean", seed: 22731, hint: "气泡一串串，海草在摇" },
  { id: "s39", name: "陨石带驿站", sceneId: "space", seed: 23431, hint: "星星数量，数清楚" },
  { id: "s40", name: "萤火营地", sceneId: "camp", seed: 24148, hint: "月亮形状、鹿角和火苗" },
  { id: "s41", name: "海风咖啡馆", sceneId: "cafe", seed: 24919, hint: "月亮、绿植和吧台上的条纹" },
  { id: "s42", name: "灯塔海湾", sceneId: "ocean", seed: 25670, hint: "海星、珊瑚与潜水员的光" },
  { id: "s43", name: "太空观测站", sceneId: "space", seed: 26438, hint: "头盔面罩反射了什么" },
  { id: "s44", name: "湖畔营地", sceneId: "camp", seed: 27223, hint: "帐篷门、鹿角和最亮的星" },
  { id: "s45", name: "午夜咖啡馆", sceneId: "cafe", seed: 28025, hint: "热气升起来，猫尾巴在动" },
  { id: "s46", name: "珊瑚礁群", sceneId: "ocean", seed: 28844, hint: "深海里，每处都得盯紧" },
  { id: "s47", name: "跃迁通道", sceneId: "space", seed: 29680, hint: "最后一跳，外星人也在看" },
  { id: "s48", name: "极光营地", sceneId: "camp", seed: 30533, hint: "极光下，萤火虫藏着秘密" },
  { id: "s49", name: "打烊前咖啡馆", sceneId: "cafe", seed: 31403, hint: "关门前最后一杯，注意月亮" },
  { id: "s50", name: "远洋海湾", sceneId: "ocean", seed: 32290, hint: "终点站，海龟和海星都别漏" },
  { id: "s51", name: "月球补给站", sceneId: "space", seed: 33805, hint: "先看头盔面罩，再盯外星人眼睛和多出的星星" },
  { id: "s52", name: "海边营地", sceneId: "camp", seed: 34522, hint: "先看萤火虫，再盯树梢多出的枝和最亮的星" },
  { id: "s53", name: "晨雾咖啡馆", sceneId: "cafe", seed: 35252, hint: "先看墙上的画，再盯樱桃和盆栽" },
  { id: "s54", name: "海藻海湾", sceneId: "ocean", seed: 35995, hint: "先看海龟脚蹼，再盯海草和珊瑚枝" },
  { id: "s55", name: "火星基地", sceneId: "space", seed: 36792, hint: "先看岩石坑，再盯行星颜色和外星人眼睛" },
  { id: "s56", name: "山顶营地", sceneId: "camp", seed: 37561, hint: "先看月亮形状，再盯最亮的星和树梢多出的枝" },
  { id: "s57", name: "暖灯咖啡馆", sceneId: "cafe", seed: 38343, hint: "先看咖啡热气，再盯台灯和盆栽" },
  { id: "s58", name: "鲸歌海湾", sceneId: "ocean", seed: 39138, hint: "先看海草，再盯海星颜色和气泡" },
  { id: "s59", name: "星际码头", sceneId: "space", seed: 39946, hint: "先看行星环角度，再盯行星颜色和卫星天线" },
  { id: "s60", name: "林中小屋", sceneId: "camp", seed: 40767, hint: "先看火苗，再盯鹿角和最亮的星" },
  { id: "s61", name: "窗边咖啡馆", sceneId: "cafe", seed: 41601, hint: "先看墙上的画，再盯樱桃和盆栽" },
  { id: "s62", name: "珍珠海湾", sceneId: "ocean", seed: 42448, hint: "先看海草，再盯气泡和潜水灯" },
  { id: "s63", name: "太空温室", sceneId: "space", seed: 43308, hint: "先看行星环角度，再盯卫星天线和行星颜色" },
  { id: "s64", name: "秋叶营地", sceneId: "camp", seed: 44181, hint: "先看萤火虫，再盯鹿角和帐篷门" },
  { id: "s65", name: "阁楼咖啡馆", sceneId: "cafe", seed: 45067, hint: "先看台灯，再盯墙上的画和咖啡热气" },
  { id: "s66", name: "海豚海湾", sceneId: "ocean", seed: 45966, hint: "先看水母触手，再盯珊瑚枝和海草" },
  { id: "s67", name: "银河驿站", sceneId: "space", seed: 46878, hint: "先看多出的星星，再盯行星环角度和火箭舷窗" },
  { id: "s68", name: "清晨营地", sceneId: "camp", seed: 47844, hint: "先看鹿角，再盯月亮形状和树梢多出的枝" },
  { id: "s69", name: "圣诞咖啡馆", sceneId: "cafe", seed: 48782, hint: "先看墙上的画，再盯猫尾巴和窗外的月亮" },
  { id: "s70", name: "落日海湾", sceneId: "ocean", seed: 49815, hint: "先看气泡，再盯海星颜色和海龟脚蹼" },
  { id: "s71", name: "卫星维修站", sceneId: "space", seed: 50779, hint: "先看多出的星星，再盯外星人眼睛和头盔面罩" },
  { id: "s72", name: "月夜营地", sceneId: "camp", seed: 51756, hint: "先看背包扣，再盯萤火虫和树梢多出的枝" },
  { id: "s73", name: "花园咖啡馆", sceneId: "cafe", seed: 52828, hint: "先看猫尾巴，再盯墙上的画和樱桃" },
  { id: "s74", name: "冰海海湾", sceneId: "ocean", seed: 53872, hint: "先看海草，再盯气泡和鱼的花纹" },
  { id: "s75", name: "黑洞观测台", sceneId: "space", seed: 54929, hint: "先看外星人眼睛，再盯卫星天线和多出的星星" },
  { id: "s76", name: "松林营地", sceneId: "camp", seed: 55958, hint: "先看鹿角，再盯火苗和树梢多出的枝" },
  { id: "s77", name: "炉火咖啡馆", sceneId: "cafe", seed: 57000, hint: "先看台灯，再盯猫尾巴和窗外的月亮" },
  { id: "s78", name: "珊瑚花园", sceneId: "ocean", seed: 58055, hint: "先看海星颜色，再盯珊瑚枝和气泡" },
  { id: "s79", name: "曲速引擎室", sceneId: "space", seed: 59164, hint: "先看岩石坑，再盯行星颜色和多出的星星" },
  { id: "s80", name: "篝火晚会", sceneId: "camp", seed: 60327, hint: "先看萤火虫，再盯火苗和树梢多出的枝" },
  { id: "s81", name: "晨光咖啡馆", sceneId: "cafe", seed: 61421, hint: "先看盆栽，再盯咖啡热气和樱桃" },
  { id: "s82", name: "深海裂谷", sceneId: "ocean", seed: 62569, hint: "先看海龟脚蹼，再盯气泡和海草" },
  { id: "s83", name: "冰巨星轨道", sceneId: "space", seed: 63771, hint: "先看头盔面罩，再盯行星环角度和多出的星星" },
  { id: "s84", name: "荒野营地", sceneId: "camp", seed: 64945, hint: "先看背包扣，再盯月亮形状和萤火虫" },
  { id: "s85", name: "薄暮咖啡馆", sceneId: "cafe", seed: 66173, hint: "先看猫尾巴，再盯墙上的画和窗外的月亮" },
  { id: "s86", name: "银沙海湾", sceneId: "ocean", seed: 67332, hint: "先看鱼的花纹，再盯海龟脚蹼和水母触手" },
  { id: "s87", name: "星云补给舰", sceneId: "space", seed: 68504, hint: "先看行星颜色，再盯头盔面罩和卫星天线" },
  { id: "s88", name: "河畔营地", sceneId: "camp", seed: 69935, hint: "先看最亮的星，再盯月亮形状和帐篷门" },
  { id: "s89", name: "秋日咖啡馆", sceneId: "cafe", seed: 71133, hint: "先看猫尾巴，再盯吧台条纹和墙上的画" },
  { id: "s90", name: "潮汐浅湾", sceneId: "ocean", seed: 72344, hint: "先看海星颜色，再盯水母触手和海草" },
  { id: "s91", name: "空间站餐厅", sceneId: "space", seed: 73568, hint: "先看卫星天线，再盯外星人眼睛和岩石坑" },
  { id: "s92", name: "晨雾营地", sceneId: "camp", seed: 74805, hint: "先看树梢多出的枝，再盯最亮的星和萤火虫" },
  { id: "s93", name: "夏夜咖啡馆", sceneId: "cafe", seed: 76055, hint: "先看吧台条纹，再盯盆栽和樱桃" },
  { id: "s94", name: "海螺海湾", sceneId: "ocean", seed: 77318, hint: "先看潜水灯，再盯气泡和海草" },
  { id: "s95", name: "太阳帆甲板", sceneId: "space", seed: 78594, hint: "先看多出的星星，再盯火箭舷窗和行星环角度" },
  { id: "s96", name: "星空木屋", sceneId: "camp", seed: 79924, hint: "先看背包扣，再盯萤火虫和树梢多出的枝" },
  { id: "s97", name: "初雪咖啡馆", sceneId: "cafe", seed: 81267, hint: "先看盆栽，再盯猫尾巴和墙上的画" },
  { id: "s98", name: "远洋深湾", sceneId: "ocean", seed: 82582, hint: "先看水母触手，再盯鱼的花纹和海草" },
  { id: "s99", name: "星际灯塔", sceneId: "space", seed: 83910, hint: "先看外星人眼睛，再盯头盔面罩和卫星天线" },
  { id: "s100", name: "冬日营地", sceneId: "camp", seed: 85251, hint: "先看帐篷门，再盯萤火虫和最亮的星" }
];

export function createLevel(sceneId: SceneId, seed: number, count: number): LevelData {
  const scene = getScene(sceneId);
  const chosen = pick(
    scene.spots.map((spot) => spot.id),
    seed,
    count
  );
  const spots: Spot[] = chosen
    .map((id) => scene.spots.find((spot) => spot.id === id))
    .filter((spot): spot is Spot => Boolean(spot));
  return {
    sceneId,
    seed,
    diffIds: spots.map((spot) => spot.id),
    spots
  };
}

export function renderLevel(level: LevelData, side: "left" | "right"): string {
  const scene = getScene(level.sceneId);
  const diff = side === "right" ? new Set(level.diffIds) : new Set<string>();
  return `<svg viewBox="0 0 1000 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${scene.meta.name}（${side === "left" ? "原图" : "找不同"}）">${scene.render(side, diff)}</svg>`;
}

/** 点击命中的最近差异点；坐标使用 0–1000 × 0–700 的场景坐标系。 */
export function findHit(spots: readonly Spot[], x: number, y: number): Spot | null {
  let best: Spot | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const spot of spots) {
    const dx = spot.x - x;
    const dy = spot.y - y;
    const distance = Math.hypot(dx, dy);
    if (distance <= spot.r && distance < bestDistance) {
      best = spot;
      bestDistance = distance;
    }
  }
  return best;
}