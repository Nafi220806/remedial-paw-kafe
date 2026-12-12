import type { PageLoad } from "./$types";
import type { Menu } from "#lib/api.ts";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

interface ResponsMenu {
  success: boolean;
  data: Menu[];
}

const dataCadangan: Menu[] = [
  { id: 1, nama: "Cappuccino Dingin", kategori: "Kopi", harga: 22000, stok: 8 },
  { id: 2, nama: "Matcha Latte", kategori: "Non-Kopi", harga: 24000, stok: 0 },
  { id: 3, nama: "Croissant Butter", kategori: "Makanan", harga: 18000, stok: 5 },
];

export const load: PageLoad = async ({ fetch }) => {
  try {
    const respons = await fetch(`${API_URL}/menu`);
    if (!respons.ok) return { menu: dataCadangan, dariApi: false };
    const isi: ResponsMenu = await respons.json();
    return {
      menu: isi.success ? isi.data : dataCadangan,
      dariApi: isi.success,
    };
  } catch {
    return { menu: dataCadangan, dariApi: false };
  }
};
