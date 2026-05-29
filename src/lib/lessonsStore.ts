import { LESSONS as SEED, type Lesson } from "@/data/lessons";

const KEY = "microlearn_admin_lessons_v1";
const DELETED_KEY = "microlearn_admin_deleted_seed_v1";

type Listener = () => void;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l());
}

function readCustom(): Lesson[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Lesson[]) : [];
  } catch {
    return [];
  }
}

function writeCustom(list: Lesson[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
  emit();
}

function readDeleted(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DELETED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeDeleted(ids: string[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(DELETED_KEY, JSON.stringify(ids));
  emit();
}

export const lessonsStore = {
  /** Subscribe to changes (returns unsubscribe). */
  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },

  /** Full merged lessons list (seed minus deleted, plus user-created). */
  list(): Lesson[] {
    const deleted = new Set(readDeleted());
    const seed = SEED.filter((l) => !deleted.has(l.id));
    return [...seed, ...readCustom()];
  },

  /** Only user-created lessons. */
  listCustom(): Lesson[] {
    return readCustom();
  },

  /** Find a lesson by id (custom or seed, respecting deletions). */
  get(id: string): Lesson | undefined {
    return lessonsStore.list().find((l) => l.id === id);
  },

  /** Whether a lesson originates from the seed (not user-created). */
  isSeed(id: string): boolean {
    return SEED.some((l) => l.id === id);
  },

  /** Create a new custom lesson. */
  create(lesson: Lesson) {
    const list = readCustom();
    if (list.some((l) => l.id === lesson.id) || SEED.some((l) => l.id === lesson.id)) {
      throw new Error("Lesson id already exists");
    }
    writeCustom([...list, lesson]);
  },

  /** Update an existing lesson. Seeded lessons get cloned into custom on first edit. */
  update(id: string, lesson: Lesson) {
    const custom = readCustom();
    const idx = custom.findIndex((l) => l.id === id);
    if (idx >= 0) {
      const next = [...custom];
      next[idx] = { ...lesson, id };
      writeCustom(next);
      return;
    }
    if (SEED.some((l) => l.id === id)) {
      // Override the seeded lesson by adding to deletions + saving the edited copy
      const deleted = readDeleted();
      if (!deleted.includes(id)) writeDeleted([...deleted, id]);
      writeCustom([...custom, { ...lesson, id }]);
      return;
    }
    throw new Error("Lesson not found");
  },

  /** Remove a lesson from view. */
  remove(id: string) {
    const custom = readCustom();
    const idx = custom.findIndex((l) => l.id === id);
    if (idx >= 0) {
      writeCustom(custom.filter((l) => l.id !== id));
    }
    if (SEED.some((l) => l.id === id)) {
      const deleted = readDeleted();
      if (!deleted.includes(id)) writeDeleted([...deleted, id]);
    }
  },

  /** Reset all admin overrides back to factory seeds. */
  resetAll() {
    writeCustom([]);
    writeDeleted([]);
  },
};

/** Generate a url-safe id from a title. */
export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || `lesson-${Date.now().toString(36)}`
  );
}
