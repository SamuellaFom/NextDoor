import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";
import { TypeRole } from "../../../enums";

@Entity({ name: "roles" })
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "enum", enum: TypeRole })
  type: TypeRole

  constructor(id: number, type: TypeRole) {
    this.id = id;
    this.type = type;
  }
}
