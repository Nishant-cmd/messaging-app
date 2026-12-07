import express from "express";
import passport from "./config/passport.js";
import routes from "./routes/index.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";

const app = express();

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
