import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "categoryEvent" })
export class CategoryEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  constructor(id: number, nom: string) {
    this.id = id;
    this.nom = nom;
  }
}