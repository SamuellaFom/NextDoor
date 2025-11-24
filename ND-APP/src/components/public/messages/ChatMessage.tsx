import "../../../assets/styles/message/index.css";
import { Message } from "../../../assets/ts/interfaces";
import { useAuth } from "../../../contexts/authContext";
import { TransactionCard } from "./transactionCard";

type ChatMessageProps = {
  message: Message;
};

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const authUserId = useAuth().id;

  const sender = message.envoyerPar;
  const isGroupMessage = !message.recuPar;
  const isSender = authUserId === sender?.id;
  const direction = isSender ? "right" : "left";
  const avatar = sender?.avatar;
  const fullName = `${sender?.prenom}`.trim();

  const time = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <li className={`chat-${direction}`}>
      <div className="chat-avatar">
        <img src={avatar} alt={fullName} />
        {isGroupMessage && !isSender && (
          <div className="chat-name">{fullName}</div>
        )}
      </div>

      <div className="chat-text">
        {message.type === "TROC_PROPOSITION" ||
        message.type === "SERVICE_PROPOSITION" ? (
          <TransactionCard
            transaction={message} {...message}
            currentUser={authUserId ?? ""}/>
        ) : (
          <span>{message.content}</span>
        )}
      </div>

      <div className="chat-hour">
        {time} <span className="bi bi-check-circle"></span>
      </div>
    </li>
  );
};
