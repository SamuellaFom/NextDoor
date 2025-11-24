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
import { CompensationType, StatusService } from "../../../enums";
import { CategoryService } from "./categoryService";

@Entity("services")
export class Service {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  titre: string;

  @Column("text")
  description: string;

  @Column()
  lieu: string;

  @Column("timestamptz")
  date_debut: Date;

  @Column("timestamptz", { nullable: true })
  date_fin: Date;

  @Column({ type: "enum", enum: CompensationType, default: CompensationType.MONETAIRE})
  compensationType: CompensationType;

  @Column({ type: "enum", enum: StatusService, default: StatusService.OUVERT })
  status: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt: Date;

  @Column("decimal", { nullable: true })
  tarif: number;

  @Column({ nullable: true })
  unite: string;

  @ManyToOne(() => CategoryService, { nullable: false, eager: true })
  @JoinColumn({ name: "categoryId" })
  category: CategoryService;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "prestataireId" })
  prestataire: User;

  @ManyToOne(() => Quartier, { nullable: false, eager: true })
  @JoinColumn({ name: "quartierId" })
  quartier: Quartier;

  constructor(
    id: string,
    titre: string,
    description: string,
    lieu: string,
    date_debut: Date,
    status: string,
    createdAt: Date,
    updatedAt: Date,
    prestataire: User,
    quartier: Quartier,
    category: CategoryService,
    date_fin: Date,
    tarif: number,
    unite: string,
    compensationType: CompensationType
  ) {
    this.id = id;
    this.titre = titre;
    this.description = description;
    this.lieu = lieu;
    this.date_debut = date_debut;
    this.date_fin = date_fin;
    this.status = status;
    this.prestataire = prestataire;
    this.quartier = quartier;
    this.category = category;
    this.tarif = tarif;
    this.unite = unite;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.compensationType = compensationType
  }
}