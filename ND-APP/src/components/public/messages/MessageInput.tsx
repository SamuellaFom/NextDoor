import { useState } from "react";
import "../../../assets/styles/message/index.css";
import { Message } from "../../../assets/ts/interfaces";
import { createMessage } from "../../../api/messages";
import { useSocket } from "../../bacics/useSocket";
import { createChatMessage } from "../../../api/groupChat";
import Error from "../../bacics/Error";

export const MessageInput = ({
  toUserId,
  toGroupId,
  onLocalSend,
}: {
  toUserId?: string;
  toGroupId?: string;
  onLocalSend?: (msg: Message) => void;
}) => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string>("");
  const socket = useSocket();

  const sendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!socket || !trimmedMessage) return;

    setMessage("");
    setError(""); 

    try {
      let response;

      if (toUserId) {
        response = await createMessage({
          recuPar: toUserId,
          content: trimmedMessage,
          type: "TEXT",
        });

        if (response.success) {
          socket.emit("send-private-message", response.data);
          onLocalSend?.(response.data);
        } else {
          setError(
            response.message || "Erreur lors de l'envoi du message privé."
          );
        }
      } else if (toGroupId) {
        response = await createChatMessage({
          groupChatId: toGroupId,
          content: trimmedMessage,
        });

        if (response.success) {
          socket.emit("send-group-message", response.data);
        } else {
          setError(
            response.message || "Erreur lors de l'envoi du message au groupe."
          );
        }
      } else {
        setError("Aucun destinataire spécifié.");
      }
    } catch (error: any) {
      console.error("Erreur lors de l'envoi :", error);
      setError(
        error.response?.data?.message || "Erreur inattendue lors de l'envoi."
      );
    }
  };

  return (
    <div className="form-group mt-3 mb-0">
      {error && <Error message={error} />}
      <textarea
        className="form-control"
        rows={3}
        placeholder="Type your message here..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) =>
          e.key === "Enter" &&
          !e.shiftKey &&
          (e.preventDefault(), sendMessage())
        }
      ></textarea>
    </div>
  );
};
