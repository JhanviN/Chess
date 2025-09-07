// import { useEffect } from "react";
// import { io } from "socket.io-client";

// function App() {
//   useEffect(() => {
//     const socket = io("http://localhost:5000", {
//       path: "/socket",
//     });

//     socket.on("connect", () => {
//       console.log("✅ Connected:", socket.id);
//       socket.emit("ping", "Hello from client!");
//     });

//     socket.on("pong", (msg) => {
//       console.log("🔗 Server says:", msg);
//     });

//     return () => {
//       socket.disconnect();
//     };
//   }, []);

//   return <h1>Chess Game</h1>;
// }

// export default App;
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
