import "../../../assets/styles/message/index.css";

const UserItem = ({
  avatar,
  name,
  status,
  isActive,
  onClick,
}: {
  avatar: string;
  name: string;
  status?: string;
  isActive: boolean;
  onClick: () => void;
}) => (
  <li className={`person ${isActive ? "active-user" : ""}`} onClick={onClick}>
    <div className="user">
      <img src={avatar || "/default-avatar.png"} alt={name} />
      <span className={`${status ? "status " + status : ""}`}></span>
    </div>
    <p className="name-time">
      <span className="name">{name}</span>
    </p>
  </li>
);
export default UserItem;
