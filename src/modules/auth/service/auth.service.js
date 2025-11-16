import { asyncHandler } from "../../../utils/response/error.js";
import * as dbService from "../../../DB/db.service.js"
import userModel from "../../../DB/model/User.model.js";
import { successResponse } from "../../../utils/response/success.js";
import { compareHash, generateHash } from "../../../utils/security/hash.security.js";
import { emailEvent, emailSubject } from "../../../utils/events/email.events.js";

export const signup = asyncHandler(async (req, res, next) => {
    const { firstName, lastName, email, password } = req.body
    const checkUser = await dbService.findOne({ model: userModel, filter: { email } })
    if (checkUser) {
        return next(new Error("email exist", { cause: 409 }))
    }
    const hashPassword = generateHash({ plainText: password })
    const user = await dbService.create({ model: userModel, data: { firstName, lastName, email, password: hashPassword } })
    emailEvent.emit(emailSubject.confirmEmail, { email, id: user._id })
    return successResponse({ res, status: 201, message: "signup", data: { user } })
})

export const confirmEmail = asyncHandler(async (req, res, next) => {
    const { email, code } = req.body
    const user = await dbService.findOne({ model: userModel, filter: { email } })
    if (!user) {
        return next(new Error("in-valid account", { cause: 404 }))
    }
    if (user.confirmEmail) {
        return next(new Error("Already verified account", { cause: 400 }))
    }
    if (!compareHash({ plainText: code, hashValue: user.confirmEmailOTP })) {
        return next(new Error("in-valid code", { cause: 400 }))
    }
    await dbService.findOneAndUpdate({ model: userModel, filter: { email }, data: { confirmEmail: true, $unset: { confirmEmailOTP: 0 } } })
    return successResponse({ res })
})