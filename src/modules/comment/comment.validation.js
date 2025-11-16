import joi from "joi"
import { generalFields } from "../../middleware/validation.middleware.js"

export const createComment = joi.object().keys({
    content: joi.string().trim().min(3).max(50000),
    file: joi.array().items(generalFields.file),
    postId: generalFields.id.required(),
    commentId: generalFields.id
}).or("content", "file")

export const updateComment = joi.object().keys({
    content: joi.string().trim().min(3).max(50000),
    file: joi.array().items(generalFields.file),
    postId: generalFields.id.required(),
    commentId: generalFields.id.required(),
}).or("content", "file")

export const likeComment = joi.object().keys({
    action: joi.string().valid("like", "unlike"),
    postId: generalFields.id.required(),
    commentId: generalFields.id.required(),
}).required()

export const freezeComment = joi.object().keys({
    postId: generalFields.id.required(),
    commentId: generalFields.id.required(),
}).required()