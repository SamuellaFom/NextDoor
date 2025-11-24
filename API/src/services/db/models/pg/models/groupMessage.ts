import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";
import { GroupChat } from "./groupChat";
import { User } from "./user";

@Entity({ name: "groupMessage" })
export class GroupMessage {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  content: string;

  @ManyToOne(() => GroupChat, { nullable: false, eager: true })
  @JoinColumn({ name: "groupChatId" })
  groupChat: GroupChat;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "envoyerPar" },)
  envoyerPar: User;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;
  
  constructor(
    groupChat: GroupChat,
    envoyerPar: User,
    content: string,
    createdAt: Date,
    id: string
  ) {
    this.groupChat = groupChat;
    this.envoyerPar = envoyerPar;
    this.content = content;
    this.createdAt = createdAt;
    this.id = id;
  }
}
