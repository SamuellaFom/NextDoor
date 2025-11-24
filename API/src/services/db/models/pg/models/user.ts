import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  OneToMany,
  ManyToOne,
  JoinColumn
} from "typeorm";
import { Role } from "./role";
import { Ville } from "./ville";
import { Quartier } from "./quatier";
import { UserSanction } from "./userSanction";
import { GroupChat } from "./groupChat";
import { Token } from "./token";
import { StatusUser, TypeRole } from "../../../enums";
import { Event } from "./event";

@Entity({ name: "users" })
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  nom: string;

  @Column()
  prenom: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ type: "enum", enum: StatusUser, default: StatusUser.OFFLINE })
  status: StatusUser;

  @Column()
  adresse: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt: Date;

  @OneToMany(() => Token, token => token.user)
  tokens: Token[];

  @ManyToOne(() => Role, { nullable: false, eager: true })
  @JoinColumn({ name: "roleId" })
  role: Role = new Role(0, TypeRole.UTILISATEUR);

  @ManyToOne(() => Quartier, { nullable: false, eager: true })
  @JoinColumn({ name: "quartierId" })
  quartier: Quartier;

  @ManyToOne(() => Ville, { nullable: false, eager: true })
  @JoinColumn({ name: "villeId" })
  ville: Ville;

  @ManyToMany(() => GroupChat, groupChat => groupChat.members)
  groupChats: GroupChat[];

  @ManyToMany(() => Event, event => event.participants)
  events: Event[];

  @OneToMany(() => UserSanction, sanction => sanction.user)
  sanctions: UserSanction[];

  constructor(
    id: string,
    nom: string,
    prenom: string,
    email: string,
    password: string,
    avatar: string,
    status: StatusUser,
    adresse: string,
    ville: Ville,
    createdAt: Date,
    updatedAt: Date,
    role: Role,
    quartier: Quartier,
    sanctions: UserSanction[],
    groupChats: GroupChat[],
    tokens: Token[],
    events: Event[]
  ) {
    this.id = id;
    this.nom = nom;
    this.prenom = prenom;
    this.email = email;
    this.password = password;
    this.avatar = avatar;
    this.status = status;
    this.adresse = adresse;
    this.ville = ville;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.quartier = quartier;
    this.role = role;
    this.sanctions = sanctions;
    this.groupChats = groupChats;
    this.tokens = tokens;
    this.events = events;
  }
}

