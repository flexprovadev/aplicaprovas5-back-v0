require("dotenv").config();
require("./auth.strategy");

const { Header } = require("./constants");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const config = require("./config");

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3000/",
  "http://localhost:3001",
  "http://localhost:3001/",
  "https://frontend-webapp-five.vercel.app",
  "https://frontend-webapp-five.vercel.app/",
];

const app = express();
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: Header.REFRESH_TOKEN,
  })
);
app.options("*", cors());
app.use(require("helmet")());
app.use(require("compression")());
app.use(require("body-parser").json({ limit: "5mb" }));

console.log("Connecting to MongoDB...");
mongoose.connect(config.database.url, config.database.opts);

const databaseConnection = mongoose.connection;

databaseConnection.on("error", (error) => {
  console.log(`Error connecting to database: ${error}`);
});

databaseConnection.on("open", () => {
  console.log("Connected to MongoDB. Starting server...");
  app.listen(config.server_port, () => {
    console.log(`Server running on port ${config.server_port}`);
    require("./bootstrap/database").initialize();
    require("./bootstrap/routes").initialize(app);
  });
});

// require("./util/grade.util.test");
