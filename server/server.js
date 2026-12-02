import express from "express";
import cors from "cors";
import weatherRoutes from "./routes/weather.js";
import preferenceRoutes from "./routes/preferences.js";

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));
app.use("/api", weatherRoutes);
app.use("/api/preferences", preferenceRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) {
    return next(error);
  }
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Request body must contain valid JSON." });
  }
  res.status(error.status || 500).json({ error: error.message || "The server could not complete the request." });
});

app.listen(port, () => {
  console.log(`Weather API server listening at http://localhost:${port}`);
});
