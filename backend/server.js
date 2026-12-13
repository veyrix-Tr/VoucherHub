import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import voucherRoutes from "./src/routes/voucherRoutes.js";
import merchantRequestRoutes from "./src/routes/merchantRequestRoutes.js";


dotenv.config();

const app = express();
app.use(express.json());

app.use(helmet());
app.use(cors());
app.use(bodyParser.json());

// Health check (no DB needed)
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "VoucherHub API" });
});

// Make sure MongoDB is connected before any API route runs (works for both local and Vercel)
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ error: "Database connection failed" });
  }
});

app.use("/api/vouchers", voucherRoutes);
app.use("/api/merchant-requests", merchantRequestRoutes);

const PORT = process.env.PORT || 5000;

// On Vercel the app is exported and run as a function; locally we start a normal server
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch(() => process.exit(1));
}

export default app;
