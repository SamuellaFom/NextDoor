import { Entity, Column, ManyToOne, JoinColumn, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./user";
import { TypeSanction } from "../../../enums";

@Entity({ name: "userSanctions" })
export class UserSanction {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { nullable: false, eager: true })
  @JoinColumn({ name: "userId" })
  user: User;

  @Column({type: 'enum', enum: TypeSanction})
  type: TypeSanction;

  @Column('text')
  raison: string;

  @Column()
  date: Date;

  @Column({ nullable: true })
  dateFin: Date;

  constructor(
    id: number,
    user: User,
    type: TypeSanction,
    raison: string,
    date: Date,
    dateFin: Date
  ) {
    this.id = id;
    this.user = user;
    this.type = type;
    this.raison = raison;
    this.date = date;
    this.dateFin = dateFin;
  }
}