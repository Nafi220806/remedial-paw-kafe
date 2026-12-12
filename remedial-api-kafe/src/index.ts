import "reflect-metadata";
import "dotenv/config";
import { AppDataSource } from "./data-source";
import app from "./app";

const PORT = Number(process.env.PORT) || 4000;

AppDataSource.initialize()
  .then(() => {
    console.log("Database PostgreSQL kafe_db terhubung.");
    app.listen(PORT, () => {
      console.log(`Server API Kafe berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Gagal menghubungkan database:", err);
    process.exit(1);
  });
