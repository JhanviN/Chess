// src/gameManager.ts
import { Chess } from "chess.js";
import { GameModel } from "./models/Game.js";

class GameManager {
  async createGame(gameId: string, player1: string) {
    const chess = new Chess();
    const game = new GameModel({
      gameId,
      fen: chess.fen(),
      players: [player1],
      turn: chess.turn(),
      status: "waiting",
    });
    await game.save();
    return game;
  }

  async joinGame(gameId: string, player2: string) {
    const game = await GameModel.findOne({ gameId });
    if (game && game.players.length === 1) {
      game.players.push(player2);
      game.status = "active";
      await game.save();
      return game;
    }
    return null;
  }

  async makeMove(gameId: string, move: { from: string; to: string; promotion?: string }) {
    const game = await GameModel.findOne({ gameId });
    if (!game) return { valid: false, message: "Game not found" };

    const chess = new Chess(game.fen);
    const result = chess.move(move);

    if (result) {
      game.fen = chess.fen();
      game.turn = chess.turn();
      if (chess.isGameOver()) {
        game.status = "finished";
        if (chess.isCheckmate()) {
          game.winner = game.turn === "w" ? game.players[1] : game.players[0];
        }
      }
      await game.save();

      return {
        valid: true,
        board: game.fen,
        over: chess.isGameOver(),
        turn: chess.turn(),
      };
    } else {
      return { valid: false, message: "Invalid move" };
    }
  }

  async getGame(gameId: string) {
    return GameModel.findOne({ gameId });
  }

  async listGames(){
    return GameModel.find();
  }
}

export const gameManager = new GameManager();
