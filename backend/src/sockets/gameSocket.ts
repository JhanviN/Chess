import { Server, Socket } from "socket.io";
import { redisClient } from "../config/redis.js";
import { GameModel } from "../models/Game.js";

// temporary in-memory match queue (later we can move to Redis)
let waitingPlayers: string[] = [];

export const registerGameHandlers = (io: Server, socket: Socket) => {
  console.log(`🎲 Game socket ready for ${socket.id}`);

  // Player wants to join matchmaking
  socket.on("findMatch", async (userId: string) => {
    console.log(`🔍 Player ${userId} searching for match...`);

    if (waitingPlayers.length > 0) {
      const opponentId = waitingPlayers.shift()!;
      const gameRoom = `game_${userId}_${opponentId}`;

      socket.join(gameRoom);
      io.to(gameRoom).emit("matchFound", { players: [userId, opponentId], gameRoom });

      console.log(`✅ Match started between ${userId} and ${opponentId}`);
    } else {
      waitingPlayers.push(userId);
      console.log(`⏳ Player ${userId} added to queue`);
    }
  });

  // Player makes a move
  socket.on("makeMove", async ({ gameRoom, move }) => {
    console.log(`♟️ Move in ${gameRoom}:`, move);

    // Broadcast move to opponent
    socket.to(gameRoom).emit("opponentMove", move);

    // Save to DB
    await GameModel.findOneAndUpdate(
      { _id: gameRoom },
      { $push: { moves: move } },
      { new: true, upsert: true }
    );
  });

  // Resign
  socket.on("resign", ({ gameRoom, userId }) => {
    io.to(gameRoom).emit("gameOver", { winner: "opponent", reason: "resignation" });
    console.log(`🏳️ Player ${userId} resigned`);
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log(`❌ Player disconnected: ${socket.id}`);
  });
};
