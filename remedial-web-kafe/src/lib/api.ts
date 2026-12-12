import { logout } from "#lib/auth.svelte.ts";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export class ApiError extends Error {
  status: number;
  errors: { field: string; message: string }[];
  constructor(
    message: string,
    status: number,
    errors: { field: string; message: string }[] = []
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export type KategoriMenu = "Kopi" | "Non-Kopi" | "Makanan";

export interface Menu {
  id: number;
  nama: string;
  kategori: KategoriMenu;
  harga: number;
  stok: number;
}

interface Envelope<T> {
  success: boolean;
  message?: string;
  errors?: { field: string; message: string }[];
  data?: T;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      "Server tidak dapat dihubungi. Pastikan API kafe berjalan.",
      0
    );
  }

  let isi: Envelope<T> | null = null;
  try {
    isi = (await response.json()) as Envelope<T>;
  } catch {
    isi = null;
  }

  // Token kedaluwarsa / tidak valid: bersihkan sesi lalu arahkan ke /login
  if (response.status === 401 && token) {
    logout();
  }

  if (!response.ok || !isi || isi.success === false) {
    throw new ApiError(
      isi?.message ?? `Permintaan gagal dengan status ${response.status}`,
      response.status,
      isi?.errors ?? []
    );
  }
  return isi.data as T;
}

export async function listMenu(): Promise<Menu[]> {
  return request("/menu");
}

export async function createMenu(input: Omit<Menu, "id">): Promise<Menu> {
  return request("/menu", { method: "POST", body: JSON.stringify(input) });
}

export async function updateMenu(
  id: number,
  input: Omit<Menu, "id">
): Promise<Menu> {
  return request(`/menu/${id}`, { method: "PUT", body: JSON.stringify(input) });
}

export async function deleteMenu(id: number): Promise<void> {
  await request(`/menu/${id}`, { method: "DELETE" });
}

export async function registerAkun(
  email: string,
  password: string
): Promise<{ id: number; email: string }> {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}
