import Joi from "joi";
import { PaginationRequest } from ".";
import { MessageType } from "../db/enums";
export interface CreateMessageRequest {
  envoyerPar: string,
  recuPar: string,
  content: string,
  type: MessageType,
  transactionService: string
  transactionTroc: string
}

export interface GetMessageRequest {
  userId: string
  otherUserId: string
  offset: number
}

export const GetMessageValidation = Joi.object<GetMessageRequest & PaginationRequest>({
  userId: Joi.string().required(),
  otherUserId: Joi.string().optional(),
  offset: Joi.number().default(0),
  limit: Joi.number().min(1).max(100).default(20),
}).options({ abortEarly: false });

export const CreateMessageValidation = Joi.object<CreateMessageRequest>({
  envoyerPar: Joi.string().required(),
  recuPar: Joi.string().required(),
  content: Joi.string().max(1000).required(),
  type: Joi.string().valid(...Object.values(MessageType)).optional(),
  transactionTroc: Joi.string().optional(),
  transactionService: Joi.string().optional()
}).options({ abortEarly: false });

