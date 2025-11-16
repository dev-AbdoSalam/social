import { asyncHandler } from "../../../utils/response/error.js";
import * as dbService from "../../../DB/db.service.js"
import userModel, { roleTypes } from "../../../DB/model/User.model.js";
import { successResponse } from "../../../utils/response/success.js";
import { compareHash, generateHash } from "../../../utils/security/hash.security.js";
import { emailEvent, emailSubject } from "../../../utils/events/email.events.js";
import postModel from "../../../DB/model/Post.model.js";


export const profile = asyncHandler(async (req, res, next) => {
    await dbService.find({ model: userModel, filter: { _id: req.user._id } })
    return successResponse({ res, data: { user: req.user } })
})

export const shareProfile = asyncHandler(async (req, res, next) => {
    const { profileId } = req.params
    let user = ""
    if (profileId == req.user._id) {
        user = req.user
    } else {
        user = await dbService.findOneAndUpdate({
            model: userModel,
            filter: { _id: req.params.profileId },
            data: {
                $push: {
                    viewers: {
                        userId: req.user._id,
                        time: Date.now()
                    }
                }
            },
            options: { new: true },
            select: "firstName lastName email"
        })
    }
    return user ? successResponse({ res, data: { user } }) : next(new Error("in-valid account", { cause: 404 }))
})

export const updateProfile = asyncHandler(async (req, res, next) => {
    const user = await dbService.findOneAndUpdate({ model: userModel, filter: { _id: req.user._id, isDeleted: { $exists: false } }, data: { ...req.body }, options: { new: true } })
    return successResponse({ res, data: { user } })
})

export const updatePassword = asyncHandler(async (req, res, next) => {
    const { oldPassword, newPassword } = req.body
    if (!compareHash({ plainText: oldPassword, hashValue: req.user.password })) {
        return next(new Error("in-valid oldPassword", { cause: 400 }))
    }
    await dbService.findOneAndUpdate({
        model: userModel,
        filter: { _id: req.user._id, isDeleted: { $exists: false } },
        data: { password: generateHash({ plainText: newPassword }), changeCredentialsTime: Date.now() }

    })
    return successResponse({ res })
})

export const updateEmail = asyncHandler(async (req, res, next) => {
    const { email } = req.body
    const user = await dbService.findOne({ model: userModel, filter: { email } })
    if (user) {
        return next(new Error("email exist", { cause: 409 }))
    }
    await dbService.findOneAndUpdate({
        model: userModel,
        filter: { _id: req.user._id, isDeleted: { $exists: false } },
        data: { tempEmail: email }
    }),
        emailEvent.emit(emailSubject.confirmEmail, { id: req.user._id, email: req.user.email }),
        emailEvent.emit(emailSubject.updateEmail, { id: req.user._id, email })
    return successResponse({ res })
})

export const resetEmail = asyncHandler(async (req, res, next) => {
    const { oldCode, newCode } = req.body

    if (
        !compareHash({ plainText: oldCode, hashValue: req.user.confirmEmailOTP })
        ||
        !compareHash({ plainText: newCode, hashValue: req.user.updateEmailOTP })
    ) {
        return next(new Error("in-valid codes", { cause: 400 }))
    }
    await dbService.findOneAndUpdate({
        model: userModel,
        filter: { _id: req.user._id, isDeleted: { $exists: false } },
        data: { email: req.user.tempEmail, $unset: { tempEmail: 0, confirmEmailOTP: 0, updateEmailOTP: 0 }, changeCredentialsTime: Date.now() }
    })

    return successResponse({ res })
})

export const dashboard = asyncHandler(async (req, res, next) => {
    const result = await Promise.allSettled([
        await dbService.find({
            model: userModel,
            filter: {},
            populate: [{
                path: "viewers.userId",
                select: "firstName lastName email"
            }]
        }), dbService.find({
            model: postModel,
            filter: {}
        })
    ])
    return successResponse({ res, data: { result } })
})

export const changeRoles = asyncHandler(async (req, res, next) => {
    const { role } = req.body
    const { userId } = req.params
    const roles = req.user.role == roleTypes.superAdmin ? { role: { $nin: [roleTypes.superAdmin] } } : { role: { $nin: [roleTypes.admin, roleTypes.user] } }
    const user = await dbService.findOneAndUpdate({
        model: userModel,
        filter: { _id: userId, isDeleted: { $exists: false }, ...roles },
        data: {
            role,
            updatedBy: req.user._id
        }, options: { new: true }
    })
    return successResponse({ res, data: { user } })
})
