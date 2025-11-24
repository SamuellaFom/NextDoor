import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";
import { User } from "./user";
import { MessageType } from "../../../enums";
import { TransactionService } from "./transactionService";
import { TransactionTroc } from "./transactionTroc";

@Entity({ name: "messages" })
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "envoyerPar" })
  envoyerPar: User;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "recuPar" })
  recuPar: User;

  @Column({ type: "enum", enum: MessageType, default: MessageType.TEXT })
  type: MessageType;

  @Column({ type: 'text' })
  content: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @ManyToOne(() => TransactionService, { nullable: true, eager: true })
  transactionService?: TransactionService;

  @ManyToOne(() => TransactionTroc, { nullable: true, eager: true })
  transactionTroc?: TransactionTroc;

  constructor(
    id: number,
    envoyerPar: User,
    recuPar: User,
    type: MessageType,
    content: string,
    createdAt: Date,
    transactionTroc: TransactionTroc,
    transactionService: TransactionService
  ) {
    this.id = id;
    this.envoyerPar = envoyerPar;
    this.recuPar = recuPar;
    this.type = type;
    this.content = content;
    this.createdAt = createdAt;
    this.transactionTroc = transactionTroc;
    this.transactionService =  transactionService;
  }
}
