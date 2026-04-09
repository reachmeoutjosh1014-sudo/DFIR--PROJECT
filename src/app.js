import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import routes from "./routes/index.js";

dotenv.config();

const app = express();
const allowedOrigins = new Set([
  process.env.CLIENT_URL || "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://127.0.0.1:5173"
]);

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server tools and local browser ports used during dev/preview.
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  })
);
app.use(express.json());

app.use("/api", routes);

app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: err.message || "Internal server error."
  });
});

export default app;
