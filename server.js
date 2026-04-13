const express = require("express");
const { createClient } = require("redis");

const app = express();
const PORT = process.env.PORT || 3000;

const redisHost = process.env.REDIS_HOST || "redis";
const redisPort = process.env.REDIS_PORT || 6379;

const redisClient = createClient({
  url: `redis://${redisHost}:${redisPort}`
});

redisClient.on("error", (err) => {
  console.error("Redis error:", err.message);
});

async function startServer() {
  try {
    await redisClient.connect();
    console.log("Connected to Redis");
  } catch (err) {
    console.error("Failed to connect to Redis:", err.message);
    process.exit(1);
  }

  app.get("/", async (req, res) => {
    try {
      const visits = await redisClient.incr("visits");
      res.json({
        message: "Node.js + Redis is running",
        visits
      });
    } catch (err) {
      res.status(500).json({
        error: "Redis operation failed",
        details: err.message
      });
    }
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
