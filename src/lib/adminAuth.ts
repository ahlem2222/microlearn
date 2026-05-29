/**
 * Lightweight admin gate. Stores a flag in localStorage after the user enters
 * a hardcoded password. Intentionally NOT a real authentication system — this
 * is a simple barrier suitable for a demo project where everything lives in
 * the browser. For production, switch to a real authentication system + a roles table.
 */
const KEY = "microlearn_admin_session_v1";
export const ADMIN_PASSWORD = "microlearn2025";

type Listener = () => void;
const listeners = new Set<Listener>();
function emit() {
  listeners.forEach((l) => l());
}

export const adminAuth = {
  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  isAuthenticated(): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(KEY) === "1";
  },
  login(password: string): boolean {
    if (password !== ADMIN_PASSWORD) return false;
    if (typeof window !== "undefined") localStorage.setItem(KEY, "1");
    emit();
    return true;
  },
  logout() {
    if (typeof window !== "undefined") localStorage.removeItem(KEY);
    emit();
  },
};
