import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Troc } from "./troc";
import { User } from "./user";
import { StatusTransaction } from "../../../enums";

@Entity("transactionTroc")
export class TransactionTroc {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @ManyToOne(() => Troc, { eager: true })
  @JoinColumn({ name: "trocId" })
  troc: Troc;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: "demandeurId" })
  demandeur: User;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: "proposeurId" })
  proposeur: User;

  @Column({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  date_acceptation: Date;

  @Column({ type: "timestamptz", nullable: true })
  date_echange: Date;

  @Column({ type: "enum", enum: StatusTransaction, default: StatusTransaction.PROPOSE })
  status: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt: Date;

  constructor(
    id: string,
    troc: Troc,
    demandeur: User,
    proposeur: User,
    date_acceptation: Date,
    date_echange: Date,
    status: string,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id,
      this.troc = troc,
      this.demandeur = demandeur,
      this.proposeur = proposeur,
      this.date_acceptation = date_acceptation,
      this.date_echange = date_echange,
      this.status = status,
      this.createdAt = createdAt,
      this.updatedAt = updatedAt
  }
}
