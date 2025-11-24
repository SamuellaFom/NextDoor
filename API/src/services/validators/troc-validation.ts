import Joi from "joi";
import { StatusTransaction, StatusTroc } from "../db/enums";
import { PaginationRequest } from ".";

export type ObjetTroc = {
  nom: string;
  etat?: string;
  couleur?: string;
  [key: string]: any;
};

export interface CreateTrocRequest {
  titre: string;
  description: string;
  objets_offerts: ObjetTroc[];
  objets_recherches: ObjetTroc[];
  status: StatusTroc;
  proposeurId: string;
  quartierId: number;
}

export interface GetTrocRequest {
  id: string;
}

export interface GetTrocByQuartierRequest {
  quartierId: number;
  startDate?: Date;
  globalFilter?: string;
  etat?: string
}

export interface UpdateTrocRequest {
  id: string;
  titre: string;
  description: string;
  objets_offerts: ObjetTroc[];
  objets_recherches: ObjetTroc[];
  status: StatusTroc;
}

export interface TransactionTrocRequest {
  troc: string;
  demandeur: string;
  proposeur: string;
  date_echange: Date;
  status: StatusTransaction;
}

export interface UpdateTransactionTrocRequest {
  id: string;
  status: StatusTransaction;
  trocId: string;
}

export const TransactionTrocValidation = Joi.object<TransactionTrocRequest>({
  troc: Joi.string().required(),
  demandeur: Joi.string().required(),
  proposeur: Joi.string().required(),
  date_echange: Joi.date().optional(),
  status: Joi.string()
    .valid(StatusTransaction.ACCEPTE, StatusTransaction.PROPOSE, StatusTransaction.REFUSE)
    .required()
});

export const UpdateTransactionTrocValidation = Joi.object<UpdateTransactionTrocRequest>({
  id: Joi.string().required(),
  trocId: Joi.string().required(),
  status: Joi.string()
    .valid(StatusTransaction.ACCEPTE, StatusTransaction.PROPOSE, StatusTransaction.REFUSE)
    .required()
});

export const ObjetTrocSchema = Joi.object({
  nom: Joi.string().min(1).max(100).required(),
  etat: Joi.string().max(50).optional(),
}).unknown(true);

export const CreateTrocValidation = Joi.object<CreateTrocRequest>({
  titre: Joi.string().min(3).max(100).required(),
  description: Joi.string().min(3).max(1000).required(),
  objets_offerts: Joi.array().items(ObjetTrocSchema).min(1).required(),
  objets_recherches: Joi.array().items(ObjetTrocSchema).min(1).required(),
  status: Joi.string()
    .valid(StatusTroc.OUVERT, StatusTroc.TERMINE, StatusTroc.ANNULE, StatusTroc.EXPIRE)
    .default(StatusTroc.OUVERT)
    .optional(),
  proposeurId: Joi.string().required(),
  quartierId: Joi.number().required(),
}).options({ abortEarly: false, convert: true });

export const GetTrocValidation = Joi.object<GetTrocRequest>({
  id: Joi.string().required(),
}).options({ abortEarly: false });

export const GetTrocByQuartierValidation = Joi.object<GetTrocByQuartierRequest & PaginationRequest>({
  quartierId: Joi.number().required(),
  startDate: Joi.date().optional(),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(100).default(10),
  globalFilter: Joi.string().optional(),
  etat: Joi.string().optional()
}).options({ abortEarly: false, convert: true });

export const UpdateTrocValidation = Joi.object<UpdateTrocRequest>({
  id: Joi.string().required(),
  titre: Joi.string().min(3).max(30).required(),
  description: Joi.string().min(3).max(1000).required(),
  objets_offerts: Joi.array().items(ObjetTrocSchema).min(1).optional(),
  objets_recherches: Joi.array().items(ObjetTrocSchema).min(1).optional(),
  status: Joi.string()
    .valid(StatusTroc.OUVERT, StatusTroc.TERMINE, StatusTroc.ANNULE, StatusTroc.EXPIRE)
    .optional(),
}).options({ abortEarly: false, convert: true });
