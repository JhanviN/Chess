import mongoose, { Schema, Document } from "mongoose";

export interface IGame extends Document {
  gameId: string;
  fen: string;
  players: string[]; // socket IDs or user IDs if you add auth
  turn: string;
  status: "waiting" | "active" | "finished";
  winner?: string;
}

const GameSchema = new Schema<IGame>(
  {
    gameId: { type: String, required: true, unique: true },
    fen: { type: String, required: true },
    players: [{ type: String, required: true }],
    turn: { type: String, required: true },
    status: { type: String, enum: ["waiting", "active", "finished"], default: "waiting" },
    winner: { type: String },
  },
  { timestamps: true }
);

export const GameModel = mongoose.model<IGame>("Game", GameSchema);
