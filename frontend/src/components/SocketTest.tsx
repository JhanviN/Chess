import React, { useEffect, useState } from "react";
import { useSocket } from "../contexts/SocketContext";

export default function SocketTest() {
  const { socket } = useSocket();
  const [msgs, setMsgs] = useState<string[]>([]);

  useEffect(() => {
    if (!socket) return;
    socket.on("connect", () => setMsgs(m => [...m, `Connected: ${socket.id}`]));
    socket.on("pong", (m: string) => setMsgs(prev => [...prev, `Server: ${m}`]));
    socket.on("game:update", (data: any) => setMsgs(prev => [...prev, `Game update: ${JSON.stringify(data)}`]));
    return () => {
      socket.off("pong");
      socket.off("game:update");
    };
  }, [socket]);

  const sendPing = () => {
    if (socket) {
      socket.emit("ping", "Hello from client");
      setMsgs(prev => [...prev, "Client: Sent ping"]);
    }
  };

  const joinRoom = () => {
    const roomId = "room1";
    socket?.emit("join:room", roomId, (res: any) => {
      setMsgs(prev => [...prev, `Joined: ${JSON.stringify(res)}`]);
    });
  };

  return (
    <div>
      <h3>Socket Test</h3>
      <button onClick={sendPing}>Send Ping</button>
      <button onClick={joinRoom}>Join room1</button>
      <ul>{msgs.map((m, i) => <li key={i}>{m}</li>)}</ul>
    </div>
  );
}
