import Joi from 'joi';
import { StatusUser, TypeRole } from '../db/enums';

export interface LoginUserRequest {
  email: string;
  password: string;
}

export interface GetUserRequest {
  id: string;
}

export interface CreateUserRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  avatar: string;
  status: StatusUser;
  adresse: string;
  villeId: number;
  quartierId: number;
  roleId: number;
}

export const CreateUserValidation = Joi.object<CreateUserRequest>({
  nom: Joi.string().min(3).max(30).required(),
  prenom: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(20).required(),
  avatar: Joi.string().uri().optional(),
  status: Joi.string().valid(StatusUser.OFFLINE, StatusUser.ONLINE).optional(),
  adresse: Joi.string().min(3).max(100).required(),
  villeId: Joi.number().required(),
  quartierId: Joi.number().required(),
  roleId: Joi.number().optional(),
}).options({ abortEarly: false, convert: true });

export const LoginUserValidation = Joi.object<LoginUserRequest>({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(20).required(),
}).options({ abortEarly: false })

export const getUserValidation = Joi.object<GetUserRequest>({
  id: Joi.string().required(),
}).options({ abortEarly: false })