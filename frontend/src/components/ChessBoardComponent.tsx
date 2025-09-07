import React, { useEffect, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import { useSocket } from "../contexts/SocketContext";

type Props = { roomId: string };

export default function ChessBoardComponent({ roomId }: Props) {
  const { socket } = useSocket();
  const [game, setGame] = useState(new Chess());
  const [myColor, setMyColor] = useState<"white" | "black">("white");

  useEffect(() => {
    if (!socket) return;

    socket.on("room:update", (data: any) => {
      if (data.fen) {
        const c = new Chess(data.fen);
        setGame(c);
      }
    });

    socket.on("game:update", (data: any) => {
      if (data.fen) {
        const c = new Chess(data.fen);
        setGame(c);
      }
    });

    // request join and receive assigned color/fen
    socket.emit("join:room", roomId, (res: any) => {
      if (res?.color === "b") setMyColor("black");
      if (res?.fen) setGame(new Chess(res.fen));
    });

    return () => {
      socket.off("room:update");
      socket.off("game:update");
    };
  }, [socket, roomId]);

const onDrop = (source: string, target: string, piece: string) => {
  const local = new Chess(game.fen());
  const move = local.move({
    from: source,
    to: target,
    promotion: "q", // always promote to queen for now
  });

  if (!move) return false;

  socket?.emit("game:move", { roomId, from: source, to: target }, (res: any) => {
    if (res?.ok) {
      setGame(new Chess(res.fen));
    } else {
      setGame(new Chess(game.fen())); // rollback
      alert("Illegal move (server rejected)");
    }
  });

  return true;
};




  return (
    <div>
 <Chessboard
  position={game.fen()} // <-- correct in v5
  onPieceDrop={(source: string, target: string, piece: string) =>
    onDrop(source, target, piece)
  }
  boardOrientation={myColor === "white" ? "white" : "black"}
/>



    </div>
  );
}
