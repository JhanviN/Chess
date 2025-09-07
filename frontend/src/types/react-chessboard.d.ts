declare module "react-chessboard" {
  export interface ChessboardProps {
    position?: string; // <-- fix missing prop
    boardOrientation?: "white" | "black";
    onPieceDrop?: (
      sourceSquare: string,
      targetSquare: string,
      piece: string
    ) => boolean;
    id?: string;
    arePiecesDraggable?: boolean;
    // (you can add more props from docs as needed)
  }

  export const Chessboard: React.FC<ChessboardProps>;
}
