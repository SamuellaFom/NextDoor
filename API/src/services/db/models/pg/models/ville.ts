import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "villes" })
export class Ville {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string

  constructor(id: number, nom: string) {
    this.nom = nom;
    this.id = id;
  }
}
