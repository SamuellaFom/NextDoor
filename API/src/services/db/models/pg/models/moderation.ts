import { Entity, Column, ManyToOne, JoinColumn, PrimaryColumn, PrimaryGeneratedColumn, CreateDateColumn } from "typeorm";
import { User } from "./user";
import { StatusModeration } from "../../../enums";

@Entity({ name: "moderations" })
export class Moderation {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { nullable: true, eager: true })
  @JoinColumn({ name: "signalerPar" })
  signalerPar: User;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "userSignale" })
  userSignale: User;

  @Column()
  raison: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @Column({ type: "enum", enum: StatusModeration, default: StatusModeration.OUVERT })
  status: StatusModeration;

  constructor(
    signalerPar: User,
    userSignale: User,
    raison: string,
    createdAt: Date,
    status: StatusModeration,
    id: number
  ) {
    this.signalerPar = signalerPar;
    this.userSignale = userSignale;
    this.raison = raison;
    this.createdAt = createdAt;
    this.status = status;
    this.id = id;
  }
}
