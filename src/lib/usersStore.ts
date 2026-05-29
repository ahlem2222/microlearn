/**
 * Mock users store. Since the project keeps everything client-side, the
 * admin "users" panel works on a seeded list plus the current device's user.
 */

const KEY = "microlearn_admin_users_v1";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  level: "primary" | "middle" | "high";
  stars: number;
  premium: boolean;
  createdAt: number;
  isCurrentDevice?: boolean;
}

const SEED: AdminUser[] = [
  {
    id: "u_amal",
    name: "Amal Benali",
    email: "amal@example.com",
    level: "primary",
    stars: 240,
    premium: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 18,
  },
  {
    id: "u_youcef",
    name: "Youcef Hamdi",
    email: "youcef@example.com",
    level: "middle",
    stars: 1280,
    premium: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 42,
  },
  {
    id: "u_lina",
    name: "Lina Cherif",
    email: "lina@example.com",
    level: "high",
    stars: 60,
    premium: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
  },
  {
    id: "u_omar",
    name: "Omar Trabelsi",
    email: "omar@example.com",
    level: "middle",
    stars: 540,
    premium: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
  },
  {
    id: "u_sara",
    name: "Sara Mansouri",
    email: "sara@example.com",
    level: "high",
    stars: 2150,
    premium: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 60,
  },
];

type Listener = () => void;
const listeners = new Set<Listener>();
function emit() {
  listeners.forEach((l) => l());
}

function read(): AdminUser[] {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(SEED));
      return SEED;
    }
    return JSON.parse(raw) as AdminUser[];
  } catch {
    return SEED;
  }
}

function write(list: AdminUser[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
  emit();
}

export const usersStore = {
  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  list(): AdminUser[] {
    return read();
  },
  setPremium(id: string, premium: boolean) {
    write(read().map((u) => (u.id === id ? { ...u, premium } : u)));
  },
  remove(id: string) {
    write(read().filter((u) => u.id !== id));
  },
  resetAll() {
    if (typeof window !== "undefined") localStorage.removeItem(KEY);
    emit();
  },
};
