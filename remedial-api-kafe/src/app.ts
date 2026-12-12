import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import menuRoutes from "./routes/menu.routes";

const app = express();

// Wajib ditaruh di atas semua route agar browser & Capacitor tidak diblokir CORS
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "API Kafe aktif." });
});

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);

export default app;
