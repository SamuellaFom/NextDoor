import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Service } from "./service";
import { User } from "./user";
import { CompensationType, StatusTransaction } from "../../../enums";

@Entity("transactionService")
export class TransactionService {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @ManyToOne(() => Service, { eager: true })
  @JoinColumn({ name: "serviceId" })
  service: Service;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: "demandeurId" })
  demandeur: User;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: "prestataireId" })
  prestataire: User;

  @Column({ type: "enum", enum: CompensationType })
  compensationType: CompensationType;

  @Column({ type: "float", nullable: true })
  montant: number;

  @Column({ type: 'text', nullable: true })
  serviceEnEchange: string;

  @Column({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  date_acceptation: Date;

  @Column({ type: "timestamptz", nullable: true })
  date_fin: Date;

  @Column({ type: "enum", enum: StatusTransaction, default: StatusTransaction.PROPOSE })
  status: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt: Date;

  constructor(
    id: string,
    service: Service,
    demandeur: User,
    prestataire: User,
    compensationType: CompensationType,
    montant: number,
    serviceEnEchange: string,
    date_acceptation: Date,
    date_fin: Date,
    status: string,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id,
    this.service = service;
    this.demandeur = demandeur;
    this.prestataire = prestataire;
    this.compensationType = compensationType;
    this.montant = montant;
    this.serviceEnEchange = serviceEnEchange;
    this.date_acceptation = date_acceptation;
    this.date_fin = date_fin;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt
  }
}