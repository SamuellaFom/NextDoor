import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "./user";
import { GroupChat } from "./groupChat";
import { StatusEvent } from "../../../enums";
import { Quartier } from "./quatier";
import { CategoryEvent } from "./categoryEvent";

@Entity("events")
export class Event {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  titre: string;

  @Column("text")
  description: string;

  @Column()
  lieu: string;

  @Column("timestamptz")
  date: Date;

  @Column("timestamptz", { nullable: true })
  date_limite: Date;

  @Column({ nullable: true })
  image: string;

  @Column({ type: "enum", enum: StatusEvent, default: StatusEvent.OUVERT })
  status: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt: Date;

  @Column()
  max_participants: number;

  @ManyToOne(() => CategoryEvent, { nullable: false, eager: true })
  @JoinColumn({ name: "categoryId" })
  category: CategoryEvent;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "userId" })
  organisateur: User;

  @ManyToOne(() => Quartier, { nullable: false, eager: true })
  @JoinColumn({ name: "quartierId" })
  quartier: Quartier;

  @ManyToMany(() => User, user => user.events)
  @JoinTable({
    name: "participantsEvent",
    joinColumn: { name: "eventId", referencedColumnName: "id" },
    inverseJoinColumn: { name: "userId", referencedColumnName: "id" }
  })
  participants: User[];

  @OneToOne(() => GroupChat, groupChat => groupChat.event)
  groupChat: GroupChat;


  constructor(
    id: string,
    titre: string,
    description: string,
    lieu: string,
    date: Date,
    image: string,
    date_limite: Date,
    status: string,
    createdAt: Date,
    updatedAt: Date,
    max_participants: number,
    category: CategoryEvent,
    organisateur: User,
    participants: User[],
    groupChat: GroupChat,
    quartier: Quartier,
  ) {
    this.id = id;
    this.titre = titre;
    this.description = description;
    this.image = image
    this.lieu = lieu;
    this.date = date;
    this.date_limite = date_limite;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.max_participants = max_participants;
    this.category = category;
    this.organisateur = organisateur;
    this.participants = participants;
    this.quartier = quartier;
    this.groupChat = groupChat;
  }
}