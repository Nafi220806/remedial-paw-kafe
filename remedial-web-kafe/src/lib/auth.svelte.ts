const browser = typeof window !== "undefined";
import { goto } from "$app/navigation";

const TOKEN_KEY = "token";
const USER_KEY = "user";

export const sesi = $state<{
  token: string | null;
  user: { email: string } | null;
}>({
  token: browser ? localStorage.getItem(TOKEN_KEY) : null,
  user: browser ? JSON.parse(localStorage.getItem(USER_KEY) ?? "null") : null,
});

export function sudahLogin(): boolean {
  return Boolean(sesi.token);
}

export function simpanSesi(token: string, user: { email: string }): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  sesi.token = token;
  sesi.user = user;
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sesi.token = null;
  sesi.user = null;
  goto("/login");
}
