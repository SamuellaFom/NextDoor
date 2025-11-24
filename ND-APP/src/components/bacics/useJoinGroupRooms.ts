import { useEffect } from "react";
import { useSocket } from "./useSocket";

export const useJoinGroupRooms = (groupIds: string[] | undefined) => {
  const socket = useSocket();

  useEffect(() => {
    if (socket && groupIds?.length) {
      socket.emit("join-group-rooms", groupIds);
    }
  }, [socket, groupIds]);
};
