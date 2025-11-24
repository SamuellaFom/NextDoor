import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, Unique } from "typeorm";
import { Ville } from "./ville";
import { User } from "./user";
import { Event } from "./event";

@Entity({ name: "quartiers" })
@Unique(["nom", "ville"]) 
export class Quartier {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @ManyToOne(() => Ville, { nullable: false, eager: true })
  @JoinColumn({ name: "villeId" })
  ville: Ville;

  @OneToMany(() => User, user => user.quartier)
  users: User[];

  @OneToMany(() => Event, event => event.quartier)
  events: Event[];

  constructor(
    id: number,
    nom: string,
    ville: Ville,
    users: User[],
    events: Event[]
  ) {
    this.id = id;
    this.nom = nom;
    this.ville = ville;
    this.users = users;
    this.events = events;
  }
}
