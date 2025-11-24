import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn
} from "typeorm";
import { User } from "./user";
import { Quartier } from "./quatier";
import { StatusTroc } from "../../../enums";


export type ObjetTroc = {
  nom: string;
  etat?: string;
  couleur?: string;
  [key: string]: any;
};

@Entity("trocs")
export class Troc {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  titre: string;

  @Column("text")
  description: string;

  @Column("jsonb")
  objets_offerts: ObjetTroc[];

  @Column("jsonb")
  objets_recherches: ObjetTroc[];

  @Column({ type: "enum", enum: StatusTroc, default: StatusTroc.OUVERT })
  status: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "proposeurId" })
  proposeur: User;

  @ManyToOne(() => Quartier, { nullable: false, eager: true })
  @JoinColumn({ name: "quartierId" })
  quartier: Quartier;

  constructor(
    id: string,
    titre: string,
    description: string,
    objets_offerts: ObjetTroc[],
    objets_recherches: ObjetTroc[],
    proposeur: User,
    quartier: Quartier,
    createdAt: Date,
    updatedAt: Date,
    status: string,
  ) {
    this.id = id;
    this.titre = titre;
    this.description = description;
    this.objets_offerts = objets_offerts;
    this.objets_recherches = objets_recherches;
    this.status = status;
    this.proposeur = proposeur;
    this.quartier = quartier;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}