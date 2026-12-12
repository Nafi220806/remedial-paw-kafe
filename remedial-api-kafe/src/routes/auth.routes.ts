import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User } from "../entity/User";

const router = Router();
const userRepo = () => AppDataSource.getRepository(User);

// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || password.length < 6) {
    res.status(400).json({
      success: false,
      message: "Email wajib diisi dan password minimal 6 karakter.",
    });
    return;
  }

  try {
    const sudahAda = await userRepo().findOneBy({ email });
    if (sudahAda) {
      res.status(409).json({ success: false, message: "Email sudah terdaftar." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userBaru = userRepo().create({ email, password: passwordHash });
    const tersimpan = await userRepo().save(userBaru);

    res.status(201).json({
      success: true,
      message: "Registrasi berhasil.",
      data: { id: tersimpan.id, email: tersimpan.email },
    });
  } catch {
    res.status(500).json({ success: false, message: "Gagal mendaftarkan akun." });
  }
});

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
    return;
  }

  try {
    const user = await userRepo().findOneBy({ email });
    if (!user) {
      res.status(401).json({ success: false, message: "Email atau password salah." });
      return;
    }

    const cocok = await bcrypt.compare(password, user.password);
    if (!cocok) {
      res.status(401).json({ success: false, message: "Email atau password salah." });
      return;
    }

    const secret = process.env.JWT_SECRET || "rahasia_kafe_paw_2026";
    const token = jwt.sign({ id: user.id, email: user.email }, secret, {
      expiresIn: "1d",
    });

    res.json({
      success: true,
      message: "Login berhasil.",
      data: { token, user: { id: user.id, email: user.email } },
    });
  } catch {
    res.status(500).json({ success: false, message: "Terjadi kesalahan saat login." });
  }
});

export default router;
