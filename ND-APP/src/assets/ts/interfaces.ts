import { StatusService, StatusEvent, StatusTroc, StatusUser, StatusArticle, StatusComment } from "./enums";

export interface LoginUserRequest {
  email: string;
  password: string;
}

export const possibleEtats = [
  "Neuf",
  "Très bon état",
  "Bon état",
  "État correct",
  "À réparer"
];

export interface GetParams {
  page?: number;
  limit?: number;
  categoryId?: string;
  startDate?: string;
  createdAt?: string
  dateLimited?: string;
  endDate?: string;
  max_participants?: string;
  globalFilter?: string;
  etat?: string;
}

export interface Filters {
  categoryId?: string;
  dateStart?: string;
  dateEnd?: string;
  dateLimited?: string;
  max_participants?: string;
  globalFilter?: string;
  etat?: string;
}

export interface RegisterUserRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  avatar: File | null;
  adresse: string;
  villeId: number;
  quartierId: number;
}

export type DecodedToken = {
  userId: string;
  role: string;
  name: string;
};

export type AuthContextType = {
  user: string | null;
  id: string | null;
  role: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: () => void;
  logout: () => void;
};

export type AuthProviderProps = {
  children: React.ReactNode;
};

export interface Ville {
  id: number;
  nom: string;
}

export interface Quartier {
  id: number;
  nom: string;
}

export interface Category {
  id: number;
  nom: string;
}

export interface User {
  id?: string;
  nom: string;
  prenom: string;
  email: string;
  password: string;
  avatar: string;
  status: StatusUser;
  adresse: string;
  ville: Ville;
  quartier: Quartier;
  role?: {
    type: string
  }
}

export interface Event {
  id: string;
  titre?: string;
  description?: string;
  lieu?: string;
  date?: Date;
  date_limite?: Date;
  status?: StatusEvent;
  createdAt?: Date;
  image?: string;
  max_participants?: number;
  category?: Category;
  organisateur?: User;
  participants?: User[];
}

export interface Service {
  id: string;
  titre?: string;
  description?: string;
  lieu?: string;
  date_debut?: Date;
  date_fin?: Date;
  status?: StatusService;
  createdAt?: Date;
  tarif?: number;
  unite?: string;
  category?: Category;
  prestataire?: User;
  compensationType?: string
}

export type ObjetTroc = {
  nom: string;
  etat?: string;
};

export interface Troc {
  id: string;
  titre?: string;
  description?: string;
  objets_offerts?: ObjetTroc[];
  objets_recherches?: ObjetTroc[];
  status?: StatusTroc;
  createdAt?: Date;
  proposeur?: User;
  participants?: User[];
}

export interface Message {
  id: string;
  content?: string;
  createdAt?: Date;
  envoyerPar?: User;
  recuPar: User;
  type: string,
  transactionService?: TransactionService
  transactionTroc?: TransactionTroc
}

export interface TransactionService {
  id: string,
  service: Service,
  demandeur: User,
  prestataire: User,
  compensationType: string,
  montant?: number,
  serviceEnEchange?: string,
  date_acceptation: Date,
  date_fin: Date,
  status: string,
}

export interface TransactionTroc {
  id: string,
  troc: Troc,
  demandeur: User,
  proposeur: User,
  date_acceptation: Date,
  date_echange: Date,
  status: string,
}

export interface GroupChat {
  id: string;
  nom: string;
  event?: Event
}

export interface GroupMessage {
  id: string;
  content: string;
  createdAt?: Date;
  groupChat: GroupChat;
  envoyerPar: User;
}

export type Conversation =
  | { type: "user"; participant: User }
  | { type: "group"; group: GroupChat; avatar: string; status: string };


export enum StatusEchange {
  PROPOSE = 'propose',
  EN_COURS = 'en_cours',
  ACCEPTE = 'accepte',
  REFUSE = 'refuse',
  ANNULE = 'annule',
  TERMINE = 'termine',
}

export interface Echange {
  service?: string,
  troc?: string,
  initiateur: string,
  receveur: string,
  status: StatusEchange,
  date_proposition?: Date,
  date_acceptation?: Date,
  date_refus?: Date,
  lieu_echange: string,
  mode_echange: ModeEchange
  tarif_propose?: number,
  objets_propose?: ObjetTroc[],
}

export enum ModeEchange {
  MAIN_PROPRE = 'en_main_propre',
  LIVRAISON = 'livraison',
  EN_LIGNE = 'en_ligne',
  DOMICILE = 'a_domicile',
  LIEU_TIERS = 'lieu_convenu',
  AUTRE = 'autre',
}

export interface TransactionTrocRequest {
  troc: string;
  demandeur: string;
  proposeur: string;
  date_echange: Date;
  status: string;
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  status: StatusComment;
  createdAt: Date;
  updatedAt: Date;
}

export interface Article {
  _id: string;
  title: string;
  content: string;
  image: string;
  authorId: string;
  commentCount: number;
  status: StatusArticle;
  createdAt: Date;
  updatedAt: Date;
  comments: Comment[];
}

export interface Sanction {
  id?: number;
  user?: User;
  type: string,
  raison: string,
  date: string,
  dateFin: string,
  userId: string
}