import Joi from "joi";

export interface GetCategoryRequest {
  id: number
}

export const GetCategoryValidation = Joi.object<GetCategoryRequest>({
  id: Joi.number().required()
}).options({ abortEarly: false });

export const CreateCategoryValidation = Joi.object({
  nom: Joi.string().min(2).max(50).required(),
}).options({ abortEarly: false });

export const UpdateCategoryValidation = Joi.object({
  id: Joi.number().integer().positive().required(),
  nom: Joi.string().min(2).max(50).required(),
}).options({ abortEarly: false });

export const DeleteCategoryValidation = Joi.object({
  id: Joi.number().integer().positive().required(),
}).options({ abortEarly: false });
