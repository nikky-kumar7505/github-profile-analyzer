require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const profileRoutes = require("./routes/profileRoutes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({
    message: "GitHub Profile Analyzer API is running",
    endpoints: {
      analyze: "POST /api/profiles { username, refresh? }",
      all: "GET /api/profiles",
      single: "GET /api/profiles/:username",
    },
  });
});

app.use("/api", profileRoutes);
app.use(errorHandler);

module.exports = app;