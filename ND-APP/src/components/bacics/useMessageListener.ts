import { useEffect } from "react";
import { useSocket } from "./useSocket";
import { Message, GroupMessage } from "../../assets/ts/interfaces";

export const useMessageListener = (
  onMessage: (message: any) => void
) => {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handlePrivateMessage = (message: Message) => {
      onMessage(message);
    };

    const handleGroupMessage = (message: GroupMessage) => {
      onMessage(message);
    };

    socket.on("receive-private-message", handlePrivateMessage);
    socket.on("receive-group-message", handleGroupMessage);

    return () => {
      socket.off("receive-private-message", handlePrivateMessage);
      socket.off("receive-group-message", handleGroupMessage);
    };
  }, [socket, onMessage]);
};