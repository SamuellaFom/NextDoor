import Joi from "joi"

export interface GetGroupChatRequest {
  postId: string
}

export interface CreateGroupMessageRequest {
  content: string,
  groupChatId: string,
  userId: string,
};

export const CreateGroupMessageValidation = Joi.object<CreateGroupMessageRequest>({
  content: Joi.string().max(1000).required(),
  groupChatId: Joi.string().required(),
  userId: Joi.string().required(),
}).options({ abortEarly: false });

export const GetGroupChatValidation = Joi.object<GetGroupChatRequest>({
  postId: Joi.string().required()
}).options({ abortEarly: false });