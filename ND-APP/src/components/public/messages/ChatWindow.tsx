import { ChatMessage } from "./ChatMessage";
import { MessageInput } from "./MessageInput";
import "../../../assets/styles/message/index.css";
import { Message } from "../../../assets/ts/interfaces";
import React, { useEffect, useRef, useState } from "react";
import { useMessageListener } from "../../bacics/useMessageListener";
import { Conversation } from "../../../assets/ts/interfaces";

export const ChatWindow = ({
  messages: initialMessages,
  conversation,
}: {
  messages: Message[];
  conversation: Conversation;
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useMessageListener((msg) => {
    if (
      conversation.type === "user" &&
      (msg.recuPar.id === conversation.participant.id ||
        msg.envoyerPar.id === conversation.participant.id)
    ) {
      setMessages((prev) => [...prev, msg]);
    } else if (
      conversation.type === "group" &&
      msg.groupChat?.id === conversation.group.id
    ) {
      setMessages((prev) => [...prev, msg]);
    }
  });

  let lastDate = "";
  const formatDate = (iso?: string | Date) => {
    if (!iso) return "";
    const date = typeof iso === "string" ? new Date(iso) : iso;
    if (isNaN(date.getTime())) return "";

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Aujourd’hui";
    if (date.toDateString() === yesterday.toDateString()) return "Hier";

    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <>
      <div className="chat-header">
        <h2 className="chat-title">
          {conversation.type === "user"
            ? `${conversation.participant.nom} ${conversation.participant.prenom}`
            : conversation.group.nom}
        </h2>

        {conversation.type === "group" && (
          <button
            className="see-more-button"
            /* onClick={() => setShowParticipants(true)} */ // Tu peux gérer une modale ou autre avec ce state
          >
            Voir plus
          </button>
        )}
      </div>

      <ul className="chat-window">
        {messages.map((msg) => {
          const msgDate = formatDate(msg.createdAt);
          const showDate = msgDate !== lastDate;
          lastDate = msgDate;

          return (
            <React.Fragment key={msg.id}>
              {showDate && <li className="date-separator">{msgDate}</li>}
              <ChatMessage message={msg} />
            </React.Fragment>
          );
        })}
        <div ref={bottomRef} />
      </ul>

      <MessageInput
        toUserId={
          conversation.type === "user" ? conversation.participant.id : undefined
        }
        toGroupId={
          conversation.type === "group" ? conversation.group.id : undefined
        }
        onLocalSend={(msg) => setMessages((prev) => [...prev, msg])}
      />
    </>
  );
};
