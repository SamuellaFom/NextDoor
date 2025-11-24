import Joi from "joi";

export interface CreateQuatierRequest {
  nom: string;
  villeId: number;
}

export interface GetQuatierRequest {
  id: number
}

export interface GetQuatierByVilleRequest {
  villeId: number
}

export interface UpdateQuatierRequest {
  id: number
  nom: string;
  villeId: number;
}

export const getQuartierByVilleValidation = Joi.object<GetQuatierByVilleRequest>({
  villeId: Joi.number().required()
}).options({ abortEarly: false });

export const getQuartierValidation = Joi.object<GetQuatierRequest>({
  id: Joi.number().required()
}).options({ abortEarly: false });

export const createQuartierValidation = Joi.object<CreateQuatierRequest>({
  nom: Joi.string().min(1).max(255).required(),
  villeId: Joi.number().integer().positive().required(),
}).options({ abortEarly: false });


export const updateQuartierValidation = Joi.object<UpdateQuatierRequest>({
  id: Joi.number().required(),
  nom: Joi.string().min(1).max(255).optional(),
  villeId: Joi.number().integer().positive().optional(),
}).options({ abortEarly: false });