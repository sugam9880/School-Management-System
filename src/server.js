import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const server = express();

server.use(
  cors({
    origin: "https://localhost:5173",
    credentials: true,
  })
);
server.use(express.json({ limit: "30kb" }));

server.use(
  express.urlencoded({
    extended: true,
    limit: "30kb",
  })
);

server.use(express.static("Public"));

server.use(cookieParser());

// routes
import { userRouter } from "./Routes/user.route.js";

// routes declaration
server.use("/lumbini/bhalwari/users/createAccount", userRouter);

// error handling
server.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    statusCode: err.statusCode || 500,
    message: err.message || "Something went wrong",
    success: err.success ?? false,
    data: err.data ?? null,
    errors: err.errors ?? [],
  });
});

export { server };
