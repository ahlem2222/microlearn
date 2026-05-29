/**
 * Views store — simulates lesson view counts using localStorage.
 * Seed lessons get random initial views for demo purposes.
 */

import { LESSONS as SEED } from "@/data/lessons";

const KEY = "microlearn_views_v1";
const INITIALIZED_KEY = "microlearn_views_initialized_v1";

type ViewsMap = Record<string, number>;

function read(): ViewsMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ViewsMap) : {};
  } catch {
    return {};
  }
}

function write(map: ViewsMap) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(map));
}

/** Ensure seed lessons have demo view counts on first visit. */
function ensureInitialized(): ViewsMap {
  const map = read();
  if (typeof window === "undefined") return map;

  const initialized = localStorage.getItem(INITIALIZED_KEY);
  if (initialized) return map;

  // Seed random view counts for demo
  for (const lesson of SEED) {
    if (!(lesson.id in map)) {
      map[lesson.id] = Math.floor(Math.random() * 800) + 50;
    }
  }
  write(map);
  localStorage.setItem(INITIALIZED_KEY, "1");
  return map;
}

export const viewsStore = {
  /** Get view count for a single lesson. */
  getViews(lessonId: string): number {
    const map = ensureInitialized();
    return map[lessonId] ?? 0;
  },

  /** Get total views across all lessons. */
  getTotalViews(): number {
    const map = ensureInitialized();
    return Object.values(map).reduce((sum, v) => sum + v, 0);
  },

  /** Get all views as a map. */
  getAll(): ViewsMap {
    return ensureInitialized();
  },

  /** Increment view count for a lesson. */
  incrementView(lessonId: string) {
    const map = ensureInitialized();
    map[lessonId] = (map[lessonId] ?? 0) + 1;
    write(map);
  },
};
