import express from "express";
import cors from "cors";
import passport from "./config/passport.js";
import routes from "./routes/index.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";

const app = express();

const configuredOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : null;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (configuredOrigins) {
        return callback(null, configuredOrigins.includes(origin));
      }
      const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(
        origin,
      );
      return callback(null, isLocalhost);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Parse incoming request from forms body
app.use(express.urlencoded({ extended: true }));

// Parse incoming json request
app.use(express.json());

// Initialize Passport
app.use(passport.initialize());

// Routes
app.use("/users", routes.user);
app.use("/messages", routes.message);
app.use("/conversations", routes.conversation);
app.use("/contacts", routes.contact);
app.use("/notifications", routes.notification);

app.use(errorMiddleware);

export default app;
