import "dotenv/config";
import cors from "cors";
import app from "./src/app.js";

const PORT = process.env.PORT || 3000;

// CORS middleware - allows the front-end (served on a different port) to call the APIs
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`App running on port ${PORT}`);
});
