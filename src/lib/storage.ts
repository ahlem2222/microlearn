const KEYS = {
  stars: "microlearn_stars",
  favorites: "microlearn_favorites",
  premium: "microlearn_premium",
  history: "microlearn_history",
  badges: "microlearn_badges",
  name: "microlearn_name",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export const storage = {
  getStars: () => read<number>(KEYS.stars, 0),
  addStars: (n: number) => {
    const next = storage.getStars() + n;
    write(KEYS.stars, next);
    return next;
  },
  getFavorites: () => read<string[]>(KEYS.favorites, []),
  toggleFavorite: (id: string) => {
    const list = storage.getFavorites();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    write(KEYS.favorites, next);
    return next;
  },
  isFavorite: (id: string) => storage.getFavorites().includes(id),
  isPremium: () => read<boolean>(KEYS.premium, false),
  setPremium: (v: boolean) => write(KEYS.premium, v),
  getHistory: () => read<string[]>(KEYS.history, []),
  addToHistory: (id: string) => {
    const list = storage.getHistory().filter((x) => x !== id);
    const next = [id, ...list].slice(0, 10);
    write(KEYS.history, next);
    return next;
  },
  getBadges: () => read<string[]>(KEYS.badges, []),
  addBadge: (id: string) => {
    const list = storage.getBadges();
    if (list.includes(id)) return list;
    const next = [...list, id];
    write(KEYS.badges, next);
    return next;
  },
  getName: () => read<string>(KEYS.name, ""),
  setName: (v: string) => write(KEYS.name, v),
};
