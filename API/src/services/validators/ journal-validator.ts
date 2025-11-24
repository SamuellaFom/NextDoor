import Joi from "joi";
import { StatusArticle, StatusComment } from "../db/enums";

export interface CreateArticleRequest {
    title: string;
    content: string;
    image: string;
    userId: string;
}

export interface GetArticleRequest {
    id: string;
}

export interface UpdateArticleRequest {
    id: string;
    title?: string;
    content?: string;
    image?: string;
    status?: StatusArticle;
}

export interface CreateCommentRequest {
    content: string;
    userId: string;
}

export interface UpdateCommentRequest {
    commentId: string;
    content?: string;
    status?: StatusComment;
}

export interface DeleteCommentRequest {
    commentId: string;
}


export interface PaginationRequest {
    page: number;
    limit: number;
}


export const CreateArticleValidation = Joi.object<CreateArticleRequest>({
    title: Joi.string().min(3).max(120).required(),
    content: Joi.string().min(10).max(10_000).required(),
    image: Joi.string().uri().optional(),
    userId: Joi.string().required(),
}).options({ abortEarly: false, convert: true });

export const GetArticleValidation = Joi.object<GetArticleRequest>({
    id: Joi.string().required(),
}).options({ abortEarly: false });

export const UpdateArticleValidation = Joi.object<UpdateArticleRequest>({
    id: Joi.string().required(),
    title: Joi.string().min(3).max(120).optional(),
    content: Joi.string().min(10).max(10_000).optional(),
    image: Joi.string().uri().optional(),
    status: Joi.string().valid(
        StatusArticle.PUBLISHED,
        StatusArticle.HIDDEN
    ).optional(),
}).options({ abortEarly: false, convert: true });





export const PaginationValidation = Joi.object<PaginationRequest>({
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10),
}).options({ abortEarly: false })


export const CreateCommentValidation = Joi.object<CreateCommentRequest>({
    content: Joi.string().min(1).max(3_000).required(),
    userId: Joi.string().required(),
}).options({ abortEarly: false });

export const UpdateCommentValidation = Joi.object<UpdateCommentRequest>({
    commentId: Joi.string().required(),
    content: Joi.string().min(1).max(3_000).optional(),
    status: Joi.string().valid(
        StatusComment.PUBLISHED,
        StatusComment.HIDDEN
    ).optional(),
}).options({ abortEarly: false, convert: true });

export const DeleteCommentValidation = Joi.object<DeleteCommentRequest>({
    commentId: Joi.string().required(),
}).options({ abortEarly: false });