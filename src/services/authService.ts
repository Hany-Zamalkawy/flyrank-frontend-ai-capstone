import type { User } from "@/types/auth";

interface StoredAccount extends User {
  password: string;
}

const ACCOUNTS_STORAGE_KEY = "bookshelf_accounts_v1";
const SESSION_STORAGE_KEY = "bookshelf_session_v1";

function readAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
}

function toPublicUser(account: StoredAccount): User {
  return {
    id: account.id,
    email: account.email,
    name: account.name,
  };
}

function persistSession(user: User | null): void {
  if (typeof window === "undefined") return;
  if (!user) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function registerUser(email: string, password: string, name?: string): User {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();

  if (accounts.some((acc) => acc.email === normalizedEmail)) {
    throw new Error("An account with this email already exists.");
  }

  const derivedName =
    name?.trim() || normalizedEmail.split("@")[0]?.replace(/[._-]+/g, " ") || "Reader";

  const account: StoredAccount = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    email: normalizedEmail,
    name: derivedName,
    password,
  };

  writeAccounts([...accounts, account]);
  const publicUser = toPublicUser(account);
  persistSession(publicUser);
  return publicUser;
}

export function loginUser(email: string, password: string): User {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();
  const match = accounts.find((acc) => acc.email === normalizedEmail);

  if (!match || match.password !== password) {
    throw new Error("Invalid email or password. Create an account if you are new.");
  }

  const publicUser = toPublicUser(match);
  persistSession(publicUser);
  return publicUser;
}

export function logoutUser(): void {
  persistSession(null);
}
