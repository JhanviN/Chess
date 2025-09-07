import { Server, Socket } from "socket.io";
import { Chess } from "chess.js";

type RoomState = {
  chess: Chess;
  players: Record<string, string>; // socketId -> color
};

const rooms = new Map<string, RoomState>();

export function registerSocketHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log("✅ A user connected:", socket.id);

    socket.on("join:room", (roomId: string, cb?: (res: any) => void) => {
      socket.join(roomId);
      // ensure room state
      if (!rooms.has(roomId)) {
        rooms.set(roomId, { chess: new Chess(), players: {} });
      }
      const state = rooms.get(roomId)!;
      // assign color if not assigned
      if (!Object.keys(state.players).includes(socket.id)) {
        const assigned = Object.values(state.players).includes("w") ? "b" : "w";
        state.players[socket.id] = assigned;
      }
      cb?.({ ok: true, fen: state.chess.fen(), color: state.players[socket.id] });
      io.to(roomId).emit("room:update", { fen: state.chess.fen() });
    });

    socket.on("game:move", async (data: { roomId: string; from: string; to: string; promotion?: string }, cb?: (res: any) => void) => {
      const { roomId, from, to, promotion } = data;
      const state = rooms.get(roomId);
      if (!state) return cb?.({ ok: false, error: "NO_ROOM" });

      // apply move server-side (authoritative)
      const move = state.chess.move({ from, to, promotion: promotion || "q" } as any);
      if (!move) {
        return cb?.({ ok: false, error: "ILLEGAL" });
      }
      // broadcast updated fen and move SAN
      io.to(roomId).emit("game:update", { fen: state.chess.fen(), san: move.san, from, to });
      cb?.({ ok: true, move: move.san, fen: state.chess.fen() });

      if (state.chess.isGameOver()) {
        io.to(roomId).emit("game:over", { result: getResult(state.chess) });
      }
    });

    socket.on("disconnect", () => {
      console.log("❌ A user disconnected:", socket.id);
      // optional: clean up players / rooms
      for (const [roomId, state] of rooms.entries()) {
        if (state.players[socket.id]) {
          delete state.players[socket.id];
          io.to(roomId).emit("room:update", { fen: state.chess.fen(), players: Object.values(state.players) });
        }
        if (Object.keys(state.players).length === 0) rooms.delete(roomId);
      }
    });
  });
}

function getResult(chess: Chess) {
  if (chess.isCheckmate()) {
    // find winner
    return chess.turn() === "w" ? "0-1" : "1-0";
  }
  if (chess.isStalemate()) return "1/2-1/2";
  if (chess.isThreefoldRepetition() || chess.isInsufficientMaterial() || chess.isDraw()) return "1/2-1/2";
  return "unknown";
}
