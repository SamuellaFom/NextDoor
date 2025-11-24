import Joi from "joi";
import { CompensationType, StatusService, StatusTransaction, } from "../db/enums";
import { PaginationRequest } from ".";

export interface CreateServiceRequest {
  titre: string;
  description: string;
  lieu: string;
  date_debut: Date;
  date_fin: Date;
  status: StatusService;
  tarif: number;
  unite: string;
  categoryId: number;
  quartierId: number;
  prestataireId: string;
  compensationType: CompensationType
}

export interface GetServiceRequest {
  id: string;
}

export interface GetServiceByQuartierRequest {
  quartierId: number;
  startDate?: Date;
  categoryId?: string;
  createdAt?: string
  endDate?: string;
  globalFilter?: string
}

export interface UpdateServiceRequest {
  id: string;
  titre: string;
  description: string;
  lieu: string;
  date_debut: Date;
  date_fin: Date;
  status: StatusService;
  categoryId: number;
  tarif: number;
  unite: string;
  compensationType: CompensationType
}

export interface TransactionServiceRequest {
  service: string;
  demandeur: string;
  prestataire: string;
  compensationType: CompensationType;
  montant?: number;
  serviceEnEchange?: string;
  status: StatusTransaction;
}

export interface UpdateTransactionServiceRequest {
  id: string;
  status: StatusTransaction;
  serviceId: string
}

export const UpdateTransactionServiceValidation = Joi.object<UpdateTransactionServiceRequest>({
  id: Joi.string().required(),
  serviceId: Joi.string().required(),
  status: Joi.string()
    .valid(StatusTransaction.ACCEPTE, StatusTransaction.PROPOSE, StatusTransaction.REFUSE)
    .required()
});


export const TransactionServiceValidation = Joi.object<TransactionServiceRequest>({
  service: Joi.string().required(),
  demandeur: Joi.string().required(),
  prestataire: Joi.string().required(),
  compensationType: Joi.string()
    .valid(
      CompensationType.NON_RÉMUNÉRÉ,
      CompensationType.MONETAIRE,
      CompensationType.SERVICE
    )
    .required(),
  montant: Joi.number().allow(null).optional(),
  serviceEnEchange: Joi.string().optional(),
  status: Joi.string()
    .valid(
      StatusTransaction.ACCEPTE,
      StatusTransaction.PROPOSE,
      StatusTransaction.REFUSE
    )
    .required()
});

export const GetServiceByQuartierValidation = Joi.object<GetServiceByQuartierRequest & PaginationRequest>({
  quartierId: Joi.number().required(),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(100).default(10),
  startDate: Joi.date().optional(),
  createdAt: Joi.date().optional(),
  endDate: Joi.date().optional(),
  categoryId: Joi.string().optional(),
  globalFilter: Joi.string().optional()
}).options({ abortEarly: false });

export const CreateServiceValidation = Joi.object<CreateServiceRequest>({
  titre: Joi.string().min(3).max(30).required(),
  description: Joi.string().min(3).max(1000).required(),
  lieu: Joi.string().min(3).max(100).required(),
  date_debut: Joi.date().required(),
  date_fin: Joi.date().optional(),
  compensationType: Joi.string().valid(
    CompensationType.MONETAIRE, 
    CompensationType.NON_RÉMUNÉRÉ, 
    CompensationType.SERVICE
  ).optional(),
  tarif: Joi.number().min(0).optional(),
  unite: Joi.string().allow("").optional(),
  status: Joi.string().valid(
    StatusService.ANNULE,
    StatusService.TERMINE,
    StatusService.OUVERT
  ).optional(),
  categoryId: Joi.number().integer().required(),
  quartierId: Joi.number().integer().required(),
  prestataireId: Joi.string().required(),
}).options({ abortEarly: false, convert: true });

export const GetServiceValidation = Joi.object<GetServiceRequest>({
  id: Joi.string().required(),
}).options({ abortEarly: false });

export const UpdateServiceValidation = Joi.object<UpdateServiceRequest>({
  id: Joi.string().required(),
  titre: Joi.string().min(3).max(30).optional(),
  description: Joi.string().min(3).max(1000).optional(),
  lieu: Joi.string().min(3).max(100).optional(),
  date_debut: Joi.date().optional(),
  date_fin: Joi.date().optional(),
  compensationType: Joi.string().valid(
    CompensationType.MONETAIRE, 
    CompensationType.NON_RÉMUNÉRÉ, 
    CompensationType.SERVICE
  ).optional(),
  status: Joi.string().valid(
    StatusService.ANNULE,
    StatusService.TERMINE,
    StatusService.OUVERT
  ).optional(),
  tarif: Joi.number().min(0).optional(),
  categoryId: Joi.number().integer().optional(),
  unite: Joi.string().optional(),
}).unknown(true).options({ abortEarly: false, convert: true });



