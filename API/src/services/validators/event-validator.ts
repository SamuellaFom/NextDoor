import Joi from "joi";
import { StatusEvent } from "../db/enums";
import { PaginationRequest } from ".";

export interface CreateGroupChatRequest {
  nom: string,
  eventId: string
}

export interface CreateEventRequest {
  titre: string;
  description: string;
  lieu: string;
  date: Date;
  image: string,
  date_limite: Date;
  status: StatusEvent;
  max_participants: number;
  categoryId: number;
  quartierId: number;
  organisateurId: string;
}

export interface GetEventRequest {
  id: string;
}

export interface GetEventByQuartierRequest {
  quartierId: number;
  startDate?: Date;
  categoryId?: string;
  createdAt?: string
  dateLimited?: string;
  endDate?: string;
  max_participants?: string;
  globalFilter?: string
}

export interface UpdateEventRequest {
  id: string;
  titre: string;
  description: string;
  image: string,
  lieu: string;
  date: Date;
  date_limite: Date;
  status: StatusEvent;
  max_participants: number;
  categoryId: number;
}

export interface CreateParticipateEventRequest {
  organisateurId: string;
  eventId: string
}

export const GetEventByQuartierValidation = Joi.object<GetEventByQuartierRequest & PaginationRequest>({
  quartierId: Joi.number().required(),
  startDate: Joi.date().optional(),
  categoryId: Joi.string().optional(),
  createdAt: Joi.string().isoDate().optional(),
  dateLimited: Joi.string().isoDate().optional(),
  max_participants: Joi.string().optional(),
  globalFilter: Joi.string().optional(),
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(100).default(10),
}).options({ abortEarly: false });

export const CreateParticipateEventValidation = Joi.object<CreateParticipateEventRequest>({
  organisateurId: Joi.string().required(),
  eventId: Joi.string().required()
}).options({ abortEarly: false })

export const CreateEventValidation = Joi.object<CreateEventRequest>({
  titre: Joi.string().min(3).max(30).required(),
  description: Joi.string().min(3).max(1000).required(),
  lieu: Joi.string().min(3).max(100).required(),
  image: Joi.string().uri().optional(),
  date: Joi.date().required(),
  date_limite: Joi.date().optional(),
  status: Joi.string().valid(
    StatusEvent.ANNULE,
    StatusEvent.TERMINE,
    StatusEvent.COMPLET,
    StatusEvent.OUVERT,
    StatusEvent.INSCRIPTION_OUVERTE,
    StatusEvent.INSCRIPTION_FERMEE,
    StatusEvent.EN_ATTENTE,
    StatusEvent.EN_COURS,
  ).optional(),
  max_participants: Joi.number().integer().min(1).optional(),
  categoryId: Joi.number().integer().required(),
  quartierId: Joi.number().integer().required(),
  organisateurId: Joi.string().required(),
}).options({ abortEarly: false, convert: true });

export const CreateGroupChatValidation = Joi.object<CreateGroupChatRequest>({
  nom: Joi.string().min(3).max(100).required(),
  eventId: Joi.string().required(),
}).options({ abortEarly: false })

export const GetEventValidation = Joi.object<GetEventRequest>({
  id: Joi.string().required(),
}).options({ abortEarly: false });

export const UpdateEventValidation = Joi.object<UpdateEventRequest>({
  id: Joi.string().required(),
  titre: Joi.string().min(3).max(30).optional(),
  image: Joi.string().uri().optional(),
  description: Joi.string().min(3).max(1000).optional(),
  lieu: Joi.string().min(3).max(100).optional(),
  date: Joi.date().optional(),
  date_limite: Joi.date().optional(),
  status: Joi.string().valid(
    StatusEvent.ANNULE,
    StatusEvent.TERMINE,
    StatusEvent.COMPLET,
    StatusEvent.OUVERT,
    StatusEvent.INSCRIPTION_OUVERTE,
    StatusEvent.INSCRIPTION_FERMEE,
    StatusEvent.EN_ATTENTE,
    StatusEvent.EN_COURS,
  ).optional(),
  max_participants: Joi.number().integer().min(1).optional(),
  categoryId: Joi.number().integer().optional(),
}).unknown(true).options({ abortEarly: false, convert: true });



