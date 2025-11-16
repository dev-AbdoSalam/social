import { asyncHandler } from "../../../utils/response/error.js";
import * as dbService from "../../../DB/db.service.js"
import postModel from "../../../DB/model/Post.model.js";
import { cloud } from "../../../utils/cloud/cloudinary.js";
import { successResponse } from "../../../utils/response/success.js";
import commentModel from "../../../DB/model/Comment.model.js";
import { roleTypes } from "../../../DB/model/User.model.js";

export const createComment = asyncHandler(async (req, res, next) => {
    const { postId, commentId } = req.params
    const comment = await dbService.findOne({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: false } }
    })

    if (!comment) {
        return next(new Error("in-valid commentId & postId undefind", { cause: 400 }))
    }

    const post = await dbService.findOne({
        model: postModel,
        filter: {
            _id: postId,
            isDeleted: { $exists: false }
        }
    })

    if (!post) {
        return next(new Error("in-valid postId", { cause: 400 }))
    }

    if (req.files?.length) {
        let attachments = []
        for (const file of req.files) {
            const { secure_url, public_id } = await cloud.uploader.upload(file.path, {
                folder: `${process.env.APP_NAME}/user/${req.user._id}/post/${postId}/comment`
            })
            attachments.push({ secure_url, public_id })
        }
        req.body.attachments = attachments
    }

    const saveComment = await dbService.create({
        model: commentModel,
        data: {
            ...req.body,
            postId,
            commentId,
            createdBy: req.user._id
        }
    })
    return successResponse({ res, data: { saveComment } })
})

export const updateComment = asyncHandler(async (req, res, next) => {
    const { postId, commentId } = req.params
    const comment = await dbService.findOne({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: false }, createdBy: req.user._id }
    })

    if (!comment) {
        return next(new Error("in-valid commentId & postId undefind", { cause: 400 }))
    }

    if (req.files?.length) {
        let attachments = []
        for (const file of req.files) {
            const { secure_url, public_id } = await cloud.uploader.upload(file.path, {
                folder: `${process.env.APP_NAME}/user/${req.user._id}/post/${postId}/comment`
            })
            attachments.push({ secure_url, public_id })
        }
        req.body.attachments = attachments
    }

    const saveComment = await dbService.findOneAndUpdate({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: false }, createdBy: req.user._id },
        data: {
            ...req.body,
            updatedBy: req.user._id
        },
        options: { new: true }
    })
    return successResponse({ res, data: { saveComment } })
})

export const likeComment = asyncHandler(async (req, res, next) => {
    const { postId, commentId } = req.params
    const data = req.query.action == "like" ? { $addToSet: { likes: req.user._id } } : { $pull: { likes: req.user._id } }
    const comment = await dbService.findOne({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: false }, createdBy: req.user._id }
    })
    if (!comment) {
        return next(new Error("in-valid commentId & postId undefind", { cause: 400 }))
    }
    const saveComment = await dbService.findOneAndUpdate({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: false }, createdBy: req.user._id },
        data,
        options: { new: true }
    })
    return successResponse({ res, data: { saveComment } })
})

export const freezeComment = asyncHandler(async (req, res, next) => {
    const { postId, commentId } = req.params
    const comment = await dbService.findOne({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: false }, createdBy: req.user._id }
    })
    if (
        comment.createdBy.toString() != req.user._id.toString()
        &&
        comment.createdBy.postId.toString() != req.user._id.toString()
        &&
        req.user.role != roleTypes.admin
    ) {
        return next(new Error("in-valid commentId & postId undefind", { cause: 400 }))
    }
    const saveComment = await dbService.findOneAndUpdate({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: false }, createdBy: req.user._id },
        data: {
            isDeleted: Date.now(),
            deletedBy: req.user._id,
            updatedBy: req.user._id,
        },
        options: { new: true }
    })
    return successResponse({ res, data: { saveComment } })
})

export const unfreezeComment = asyncHandler(async (req, res, next) => {
    const { postId, commentId } = req.params
    const comment = await dbService.findOne({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: true }, deletedBy: req.user._id }
    })
    if (!comment) {
        return next(new Error("in-valid commentId & postId undefind", { cause: 400 }))
    }
    const saveComment = await dbService.findOneAndUpdate({
        model: commentModel,
        filter: { _id: commentId, postId, isDeleted: { $exists: true }, deletedBy: req.user._id },
        data: {
            $unset: {
                isDeleted: 0,
                deletedBy: 0,
            },
            updatedBy: req.user._id,
        },
        options: { new: true }
    })
    return successResponse({ res, data: { saveComment } })
})