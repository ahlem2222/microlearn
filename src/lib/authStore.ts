/**
 * Auth store — manages user authentication with role-based access.
 * Stores current user session in localStorage.
 * Roles: "student" | "teacher"
 */

const SESSION_KEY = "microlearn_auth_session_v1";
const USERS_KEY = "microlearn_registered_users_v1";

export type UserRole = "student" | "teacher";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: number;
  status?: "pending" | "approved" | "rejected";
  teacherDetails?: {
    phone: string;
    subject: string;
    level: string;
    diplomaUrl: string;
    idCardUrl: string;
  };
}

type Listener = () => void;
const listeners = new Set<Listener>();
function emit() {
  listeners.forEach((l) => l());
}

function readUsers(): AuthUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as AuthUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: AuthUser[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function readSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function writeSession(user: AuthUser | null) {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  emit();
}

export const authStore = {
  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },

  currentUser(): AuthUser | null {
    return readSession();
  },

  isAuthenticated(): boolean {
    return readSession() !== null;
  },

  register(data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    subject?: string;
    level?: string;
    diplomaUrl?: string;
    idCardUrl?: string;
  }): {
    success: boolean;
    error?: string;
  } {
    const users = readUsers();
    if (users.some((u) => u.email.trim().toLowerCase() === data.email.trim().toLowerCase())) {
      return { success: false, error: "email_exists" };
    }

    const isTeacher = data.role === "teacher";
    const newUser: AuthUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: data.name.trim(),
      email: data.email.trim(),
      role: data.role,
      createdAt: Date.now(),
      status: isTeacher ? "pending" : "approved",
      teacherDetails: isTeacher
        ? {
            phone: data.phone || "",
            subject: data.subject || "",
            level: data.level || "",
            diplomaUrl: data.diplomaUrl || "",
            idCardUrl: data.idCardUrl || "",
          }
        : undefined,
    };

    // Store user in registered users list
    writeUsers([...users, newUser]);

    // Store password separately (simple demo — NOT secure for production)
    if (typeof window !== "undefined") {
      const passwords = JSON.parse(localStorage.getItem("microlearn_passwords_v1") || "{}");
      passwords[newUser.email.trim().toLowerCase()] = data.password;
      localStorage.setItem("microlearn_passwords_v1", JSON.stringify(passwords));
    }

    // Auto-login after registration only if approved
    if (newUser.status === "approved") {
      writeSession(newUser);
    }

    return { success: true };
  },

  login(email: string, password: string): { success: boolean; error?: string; user?: AuthUser } {
    const users = readUsers();
    const user = users.find((u) => u.email.trim().toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      return { success: false, error: "user_not_found" };
    }

    // Check password
    if (typeof window !== "undefined") {
      const passwords = JSON.parse(localStorage.getItem("microlearn_passwords_v1") || "{}");
      if (passwords[email.trim().toLowerCase()] !== password) {
        return { success: false, error: "wrong_password" };
      }
    }

    writeSession(user);
    return { success: true, user };
  },

  logout() {
    writeSession(null);
  },

  /** Get all registered users (for admin/teacher views) */
  getAllUsers(): AuthUser[] {
    return readUsers();
  },

  /** Get users filtered by role */
  getUsersByRole(role: UserRole): AuthUser[] {
    return readUsers().filter((u) => u.role === role);
  },

  /** Admin: Update a user's status */
  updateUserStatus(userId: string, status: "pending" | "approved" | "rejected") {
    const users = readUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx >= 0) {
      users[idx].status = status;
      writeUsers(users);
      // If the current session user is being modified, update session too
      const session = readSession();
      if (session?.id === userId) {
        if (status === "approved") writeSession(users[idx]);
        else writeSession(null); // Logout if rejected/pending
      }
      emit();
    }
  },
};
