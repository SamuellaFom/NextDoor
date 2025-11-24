import "../../assets/styles/message/index.css";
import UserList from "../../components/public/messages/UserList";
import { ChatWindow } from "../../components/public/messages/ChatWindow";
import { useEffect, useState, useCallback } from "react";
import { getListUsers, getMessages } from "../../api/messages";
import { Message, Conversation } from "../../assets/ts/interfaces";
import { getChatMessages } from "../../api/groupChat";
import { useJoinGroupRooms } from "../../components/bacics/useJoinGroupRooms";
import { useParams } from "react-router-dom";

const Messages = () => {
  const [users, setUsers] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedUser, setSelectedUser] = useState<Conversation | null>(null);
  const { groupId, userId } = useParams();

  const getUsersList = useCallback(async () => {
    try {
      const response = await getListUsers();
      if (response.success) {
        setUsers(response.data);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des utilisateurs :", error);
      setUsers([]);
    }
  }, []);

  useEffect(() => {
    getUsersList();
  }, [getUsersList]);


  useEffect(() => {
    if (!users.length) return;

    if (groupId) {
      const groupConv = users.find(
        (u) => u.type === "group" && String(u.group.id) === groupId
      );
      if (groupConv) setSelectedUser(groupConv);
    } else if (userId) {
      const userConv = users.find(
        (u) => u.type === "user" && String(u.participant.id) === userId
      );
      if (userConv) setSelectedUser(userConv);
    } else {
      setSelectedUser(null);
    }
  }, [users, groupId, userId]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedUser) return;

      try {
        const response =
          selectedUser.type === "user"
            ? await getMessages(selectedUser.participant.id)
            : await getChatMessages(selectedUser.group.id);

        setMessages(response.data || []);
      } catch (error) {
        console.error("Erreur lors de la récupération des messages :", error);
        setMessages([]);
      }
    };

    fetchMessages();
  }, [selectedUser]);

  const groupIds = users
    .filter((conv) => conv.type === "group")
    .map((conv) => conv.group.id);

  useJoinGroupRooms(groupIds);

  return (
    <div
      className={`messenger-layout ${selectedUser ? "with-chat" : "no-chat"}`}
    >
      <div className="users-container">
        <UserList
          users={users}
          selectedUser={selectedUser}
          onSelectUser={setSelectedUser}
        />
      </div>

      {selectedUser ? (
        <div className="chat-container">
          <ChatWindow conversation={selectedUser} messages={messages} />
        </div>
      ) : (
        <div className="chat-placeholder">
          <div className="business-intro">
            <h2>Bienvenue sur vos messages</h2>
            <p>
              💬 Sélectionnez un contact à gauche pour commencer à discuter.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
