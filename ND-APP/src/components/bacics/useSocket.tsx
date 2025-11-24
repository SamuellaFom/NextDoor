import { useEffect, useState, createContext, useContext } from "react";
import { io, Socket } from "socket.io-client";

const SocketContext = createContext<Socket | null>(null);

const SOCKET_URL = import.meta.env.VITE_APP_WS_URL;

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const s = io(SOCKET_URL, {
      path: "/socket.io",
      withCredentials: true,
    });

    s.on("connect", () => {
      console.log("Socket connecté :", s.id);
    });

    s.on("connect_error", (err) => {
      console.error("Erreur de connexion socket :", err.message);
    });
  
    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
