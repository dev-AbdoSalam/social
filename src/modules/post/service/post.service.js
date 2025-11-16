import { cloud } from '../../../utils/cloud/cloudinary.js';
import { successResponse } from '../../../utils/response/success.js';
import { asyncHandler } from './../../../utils/response/error.js';
import * as dbService from "../../../DB/db.service.js"
import postModel from '../../../DB/model/Post.model.js';
import { roleTypes } from '../../../DB/model/User.model.js';
import { pignate } from '../../../pigination.js';

export const createPost = asyncHandler(async (req, res, next) => {
    const { content } = req.body
    let attachments = []
    for (const file of req.files) {
        const { secure_url, public_id } = await cloud.uploader.upload(file.path, {
            folder: `${process.env.APP_NAME}/user/${req.user._id}/post`
        })
        attachments.push({ secure_url, public_id })
    }
    const post = await dbService.create({
        model: postModel,
        data: { content, attachments, createdBy: req.user._id }
    })
    return successResponse({ res, data: { post } })
})

export const updatedPost = asyncHandler(async (req, res, next) => {
    if (req.file || req.files.length) {
        let attachments = []
        for (const file of req.files) {
            const { secure_url, public_id } = await cloud.uploader.upload(file.path, {
                folder: `${process.env.APP_NAME}/user/${req.user._id}/post`
            })
            attachments.push({ secure_url, public_id })
        }
        req.body.attachments = attachments
    }
    const post = await dbService.findOneAndUpdate({
        model: postModel,
        filter: { _id: req.params.postId, isDeleted: { $exists: false } },
        data: { ...req.body },
        options: { new: true }
    })
    return post ? successResponse({ res, data: { post } }) : next(new Error("in-valid postId", { cause: 400 }))
})

export const likePost = asyncHandler(async (req, res, next) => {
    const data = req.query.action == "like" ? { $addToSet: { likes: req.user._id } } : { $pull: { likes: req.user._id } }
    const post = await dbService.findOneAndUpdate({
        model: postModel,
        filter: { _id: req.params.postId, isDeleted: { $exists: false } },
        data,
        options: { new: true }
    })
    return post ? successResponse({ res, data: { post } }) : next(new Error("in-valid postId", { cause: 400 }))
})

export const freezePost = asyncHandler(async (req, res, next) => {
    const owner = req.user.role == roleTypes.admin ? {} : { createdBy: req.user._id }
    const post = await dbService.findOneAndUpdate({
        model: postModel,
        filter: { _id: req.params.postId, isDeleted: { $exists: false }, ...owner },
        data: {
            isDeleted: Date.now(),
            deletedBy: req.user._id,
            updatedBy: req.user._id
        },
        options: { new: true }
    })
    return post ? successResponse({ res, data: { post } }) : next(new Error("in-valid postId", { cause: 400 }))
})

export const unfreezePost = asyncHandler(async (req, res, next) => {
    const post = await dbService.findOneAndUpdate({
        model: postModel,
        filter: { _id: req.params.postId, isDeleted: { $exists: true }, deletedBy: req.user._id },
        data: {
            $unset: {
                isDeleted: 0,
                deletedBy: 0
            },
            updatedBy: req.user._id
        },
        options: { new: true }
    })
    return post ? successResponse({ res, data: { post } }) : next(new Error("in-valid postId", { cause: 400 }))
})

export const getPost = asyncHandler(async (req, res, next) => {
    const { page, size } = req.query
    const data = await pignate({
        page,size,
        model: postModel,
        filter: { isDeleted: { $exists: false } },
        populate: [{
            path: "comments",
            match: { isDeleted: { $exists: false }, commentId: { $exists: false } },
            populate: [{
                path: "replay",
                match: { isDeleted: { $exists: false } }
            }]
        }]
    })
    return successResponse({ res, data: { data } })
})