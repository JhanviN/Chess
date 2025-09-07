import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

let socket: Socket; // keep socket outside component

export default function App() {
  useEffect(() => {
    socket = io("http://localhost:5000", { path: "/socket" });

    socket.on("connect", () => {
      console.log("🔌 Connected to server:", socket.id);

      socket.emit("createGame", "Alice", (response: any) => {
        if (response.success) {
          console.log("✅ Game created:", response);
        } else {
          console.error("❌ Error:", response.error);
        }
      });
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected from server");
    });

    // Don’t auto-disconnect here (only when closing tab)
    return () => {
      if (socket.connected) {
        socket.disconnect();
      }
    };
  }, []);

  return <h1>Chess Game Test</h1>;
}
