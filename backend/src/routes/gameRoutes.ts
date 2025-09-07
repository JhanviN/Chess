import { Router } from "express";
import { gameManager } from "../gameManager.js";

const router = Router();

// Get game by ID
router.get("/:gameId", async (req, res) => {
  try {
    const game = await gameManager.getGame(req.params.gameId);
    if (!game) return res.status(404).json({ message: "Game not found" });
    res.json(game);
  } catch (err) {
    res.status(500).json({ message: "Error fetching game", error: err });
  }
});

// List all games (optional, for testing)
router.get("/", async (_req, res) => {
  try {
    const games = await gameManager.listGames();
    res.json(games);
  } catch (err) {
    res.status(500).json({ message: "Error fetching games", error: err });
  }
});

export default router;
