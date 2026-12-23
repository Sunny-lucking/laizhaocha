// AI生成
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "@/views/HomeView.vue";
import SoloView from "@/views/SoloView.vue";
import SoloPlayView from "@/views/SoloPlayView.vue";
import PkEntryView from "@/views/PkEntryView.vue";
import PkRoomView from "@/views/PkRoomView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/solo", name: "solo", component: SoloView },
    { path: "/solo/:stageId", name: "solo-play", component: SoloPlayView },
    { path: "/pk", name: "pk-entry", component: PkEntryView },
    { path: "/pk/room/:code", name: "pk-room", component: PkRoomView },
    { path: "/:pathMatch(.*)*", redirect: "/" }
  ],
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 };
  }
});

export default router;