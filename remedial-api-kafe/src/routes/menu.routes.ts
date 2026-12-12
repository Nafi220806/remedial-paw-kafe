import { Router, type Request, type Response } from "express";
import { AppDataSource } from "../data-source";
import { Menu } from "../entity/Menu";
import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();
const menuRepo = () => AppDataSource.getRepository(Menu);

const KATEGORI_VALID = ["Kopi", "Non-Kopi", "Makanan"];

interface FieldError {
  field: string;
  message: string;
}

function validasiMenu(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const kategori = typeof body.kategori === "string" ? body.kategori : "";
  const harga = Number(body.harga);
  const stok = Number(body.stok);

  if (!nama) {
    errors.push({ field: "nama", message: "Nama menu wajib diisi." });
  }
  if (!KATEGORI_VALID.includes(kategori)) {
    errors.push({
      field: "kategori",
      message: "Kategori harus Kopi, Non-Kopi, atau Makanan.",
    });
  }
  if (!Number.isFinite(harga) || harga <= 0) {
    errors.push({ field: "harga", message: "Harga harus lebih dari 0." });
  }
  if (!Number.isFinite(stok) || stok < 0) {
    errors.push({ field: "stok", message: "Stok tidak boleh negatif." });
  }
  return errors;
}

// GET /api/menu (Publik)
router.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await menuRepo().find({ order: { id: "ASC" } });
    res.json({ success: true, data });
  } catch {
    res.status(500).json({ success: false, message: "Gagal mengambil data menu." });
  }
});

// POST /api/menu (Wajib Login JWT)
router.post("/", authMiddleware, async (req: Request, res: Response) => {
  const errors = validasiMenu(req.body ?? {});
  if (errors.length > 0) {
    res.status(400).json({ success: false, message: "Data menu tidak valid.", errors });
    return;
  }

  try {
    const menuBaru = menuRepo().create({
      nama: String(req.body.nama).trim(),
      kategori: String(req.body.kategori),
      harga: Number(req.body.harga),
      stok: Number(req.body.stok),
    });
    const hasil = await menuRepo().save(menuBaru);
    res.status(201).json({ success: true, message: "Menu ditambahkan.", data: hasil });
  } catch {
    res.status(500).json({ success: false, message: "Gagal menyimpan menu." });
  }
});

// PUT /api/menu/:id (Wajib Login JWT)
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const errors = validasiMenu(req.body ?? {});
  if (errors.length > 0) {
    res.status(400).json({ success: false, message: "Data menu tidak valid.", errors });
    return;
  }

  try {
    const item = await menuRepo().findOneBy({ id });
    if (!item) {
      res.status(404).json({ success: false, message: "Menu tidak ditemukan." });
      return;
    }

    item.nama = String(req.body.nama).trim();
    item.kategori = String(req.body.kategori);
    item.harga = Number(req.body.harga);
    item.stok = Number(req.body.stok);

    const hasil = await menuRepo().save(item);
    res.json({ success: true, message: "Menu diperbarui.", data: hasil });
  } catch {
    res.status(500).json({ success: false, message: "Gagal memperbarui menu." });
  }
});

// DELETE /api/menu/:id (Wajib Login JWT)
router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const hasil = await menuRepo().delete(id);
    if (!hasil.affected) {
      res.status(404).json({ success: false, message: "Menu tidak ditemukan." });
      return;
    }
    res.json({ success: true, message: "Menu dihapus." });
  } catch {
    res.status(500).json({ success: false, message: "Gagal menghapus menu." });
  }
});

export default router;
