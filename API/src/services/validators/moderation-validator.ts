import Joi from "joi";
import { StatusModeration } from "../db/enums";

export interface CreateModerationRequest {
  signalerPar: string,
  userSignale: string,
  raison: string,
}

export interface GetModerationRequest {
  id: number
}

export interface UpdateModerationRequest {
  id: number,
  status: string
}

export const UpdateModerationValidation = Joi.object({
  id: Joi.number().integer().required(),
  status: Joi.string()
    .valid(
      StatusModeration.EN_COURS,
      StatusModeration.OUVERT,
      StatusModeration.REJETE,
      StatusModeration.TRAITE
    )
    .required()
}).options({ abortEarly: false, convert: true });

export const GetModerationValidation = Joi.object<GetModerationRequest>({
  id: Joi.number().required()
}).options({ abortEarly: false });

export const CreateModerationValidation = Joi.object<CreateModerationRequest>({
  signalerPar: Joi.string().optional(),
  userSignale: Joi.string().required(),
  raison: Joi.string().max(1000).required(),
}).options({ abortEarly: false });