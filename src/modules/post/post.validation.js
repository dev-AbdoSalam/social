import joi from "joi"
import { generalFields } from "../../middleware/validation.middleware.js"

export const createPost = joi.object().keys({
    content: joi.string().trim().min(3).max(50000),
    file: joi.array().items(generalFields.file)
}).or("content", "file")

export const updatedPost = joi.object().keys({
    content: joi.string().trim().min(3).max(50000),
    file: joi.array().items(generalFields.file),
    postId: generalFields.id.required()
}).or("content", "file")

export const likePost = joi.object().keys({
    action: joi.string().valid("like", "unlike"),
    postId: generalFields.id.required()
}).required()

export const freezePost = joi.object().keys({
    postId: generalFields.id.required()
}).required()