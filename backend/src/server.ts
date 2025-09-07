import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { gameManager } from "./gameManager.js";
import { connectDB } from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { registerGameHandlers } from "./sockets/gameSocket.js";
import gameRoutes from "./routes/gameRoutes.js";



const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/games", gameRoutes);
const server = http.createServer(app);
const io = new Server(server, {
  path: "/socket",
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] },
});

// Register socket handlers
io.on("connection", (socket) => {
  console.log(`✅ A user connected: ${socket.id}`);

  registerGameHandlers(io, socket);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, async () => {
  await connectDB();
  await connectRedis();
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});


export const initSocket = (server: any) => {
  const io = new Server(server, {
    path: "/socket",
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("createGame", async (gameId: string) => {
  const game = await gameManager.createGame(gameId, socket.id);
  socket.join(gameId);
  socket.emit("gameCreated", { gameId, fen: game.fen });
});

socket.on("joinGame", async (gameId: string) => {
  const game = await gameManager.joinGame(gameId, socket.id);
  if (game) {
    socket.join(gameId);
    io.to(gameId).emit("gameJoined", { gameId, players: game.players, fen: game.fen });
  } else {
    socket.emit("error", { message: "Game not found or already full" });
  }
});

socket.on("makeMove", async ({ gameId, move }) => {
  const result = await gameManager.makeMove(gameId, move);

  if (result.valid) {
    io.to(gameId).emit("moveMade", result);
  } else {
    socket.emit("invalidMove", result.message);
  }
});


    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};