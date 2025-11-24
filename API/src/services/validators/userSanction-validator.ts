import Joi from "joi";
import { TypeSanction } from "../db/enums";

export interface CreateSanctionRequest {
  userId: string,
  type: TypeSanction,
  raison: string,
  date: Date,
  dateFin: Date
}

export interface GetSanctionRequest {
  id: number
}

export const GetSanctionValidation = Joi.object({
  id: Joi.number().required()
}).options({ abortEarly: false});

export const CreateSanctionValidation = Joi.object({
  userId: Joi.string().required(),
  type: Joi.string().valid(TypeSanction.AVERTISSEMENT, TypeSanction.BANNISSEMENT_DEFINITIF, TypeSanction.BANNISSEMENT_TEMPORAIRE).required(),
  raison: Joi.string().required(),
  date: Joi.date().required(),
  dateFin: Joi.date().min(Joi.ref('date')).required()
}).options({ abortEarly: false, convert: true });