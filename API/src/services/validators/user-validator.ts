import Joi from "joi";
import { StatusUser } from "../db/enums";

export interface UpdateUserRequest {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  avatar: string;
  status: StatusUser;
  adresse: string;
}

export interface GetUserRequest {
  id: string;
}

export interface UpdateUserRoleRequest {
  userId: string,
  role: string
}

export const UpdateUserRoleValidation = Joi.object<UpdateUserRoleRequest>({
  userId: Joi.string().required(),
  role:  Joi.string().required(),
}).options({ abortEarly: false });

export const GetUserValidation = Joi.object<GetUserRequest>({
  id: Joi.string().required(),
}).options({ abortEarly: false });

export const UpdateUserValidation = Joi.object<UpdateUserRequest>({
  id: Joi.string().required(),
  nom: Joi.string().min(3).max(30).optional(),
  prenom: Joi.string().min(3).max(30).optional(),
  email: Joi.string().email().optional(),
  avatar: Joi.string().uri().optional(),
  status: Joi.string().valid(StatusUser.OFFLINE, StatusUser.ONLINE).optional(),
  adresse: Joi.string().min(3).max(100).optional(),
}).options({ abortEarly: false, convert: true });

