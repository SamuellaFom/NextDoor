import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  ManyToMany,
  OneToMany,
  JoinTable,
} from "typeorm";
import { User } from "./user";
import { GroupMessage } from "./groupMessage";
import { Event } from "./event";

@Entity({ name: "groupChat" })
export class GroupChat {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  nom: string;

  @OneToOne(() => Event, event => event.groupChat, { nullable: false, eager: true })
  @JoinColumn({ name: "eventId" })
  event: Event;

  @ManyToMany(() => User, user => user.groupChats)
  @JoinTable({
    name: "participantsGroupChat",
    joinColumn: { name: "groupChatId", referencedColumnName: "id" },
    inverseJoinColumn: { name: "userId", referencedColumnName: "id" }
  })
  members: User[];

  @OneToMany(() => GroupMessage, message => message.groupChat)
  messages: GroupMessage[];

  constructor(event: Event, nom: string, id: string, members: User[], messages: GroupMessage[]) {
    this.event = event;
    this.nom = nom;
    this.id = id;
    this.members = members;
    this.messages = messages;
  }
}
