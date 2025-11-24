import UserItem from "./UserItem";
import "../../../assets/styles/message/index.css";
import logo from "../../../assets/pictures/logo1.png";
import { Conversation } from "../../../assets/ts/interfaces";
import { useNavigate } from "react-router-dom";

const UserList = ({
  users,
  selectedUser,
  onSelectUser,
}: {
  users: Conversation[];
  selectedUser: Conversation | null;
  onSelectUser: (user: Conversation) => void;
}) => {
  const navigate = useNavigate();

  return (
    <div>
      <div className="chat-search-box">
        <div className="input-group">
          <input className="form-control" placeholder="Search" />
          <div className="input-group-btn">
            <span className="input-group-text bg-transparent border-0">
              <i className="bi bi-search"></i>
            </span>
          </div>
        </div>
      </div>

      <ul className="users">
        {users.map((conversation) => {
          if (conversation.type === "user") {
            const participant = conversation.participant;
            return (
              <UserItem
                key={`user-${participant.id}`}
                avatar={participant.avatar}
                name={`${participant.prenom} ${participant.nom}`}
                status={participant.status}
                isActive={
                  selectedUser?.type === "user" &&
                  selectedUser.participant.id === participant.id
                }
                onClick={() => {
                  navigate(`/messages/chat/private/${participant.id}`);
                  onSelectUser(conversation);
                }}
              />
            );
          } else if (conversation.type === "group") {
            const group = conversation.group;
            return (
              <UserItem
                key={`group-${group.id}`}
                avatar={logo}
                name={group.nom}
                isActive={
                  selectedUser?.type === "group" &&
                  selectedUser.group.id === group.id
                }
                onClick={() => {
                  navigate(`/messages/chat/group/${group.id}`);
                  onSelectUser(conversation); 
                }}
              />
            );
          } else {
            return null;
          }
        })}
      </ul>
    </div>
  );
};

export default UserList;
