import { asyncHandler } from "../../../utils/response/error.js";
import * as dbService from "../../../DB/db.service.js"
import userModel, { providerTypes, roleTypes } from "../../../DB/model/User.model.js";
import { compareHash, generateHash } from "../../../utils/security/hash.security.js";
import { decodedToken, generateToken, tokenTypes } from "../../../utils/security/token.security.js";
import { successResponse } from "../../../utils/response/success.js";
import { OAuth2Client } from 'google-auth-library';
import { emailEvent, emailSubject } from "../../../utils/events/email.events.js";

export const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body
    const user = await dbService.findOne({ model: userModel, filter: { email } })
    if (!user) {
        return next(new Error("in-valid login data", { cause: 404 }))
    }
    if (!user.confirmEmail) {
        return next(new Error("verify account please", { cause: 400 }))
    }
    if (!compareHash({ plainText: password, hashValue: user.password })) {
        return next(new Error("in-valid login data", { cause: 404 }))
    }
    const access_token = generateToken({
        payload: { id: user._id, isLoggedIn: true },
        signature: user.role == roleTypes.admin ? process.env.ACCESS_TOKEN_ADMIN : process.env.ACCESS_TOKEN_USER
    })
    const refresh_token = generateToken({
        payload: { id: user._id, isLoggedIn: true },
        signature: user.role == roleTypes.admin ? process.env.REFRESH_TOKEN_ADMIN : process.env.REFRESH_TOKEN_USER,
        expiresIn: 31536000
    })
    return successResponse({ res, message: "login", data: { token: { access_token, refresh_token } } })
})

export const loginWithGmail = asyncHandler(async (req, res, next) => {
    const { idToken } = req.body
    const client = new OAuth2Client();
    async function verify() {
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.WEB_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        return payload
    }
    const payload = await verify()
    if (!payload.email_verified) {
        return next(new Error("in-valid account", { cause: 404 }))
    }
    let user = await dbService.findOne({ model: userModel, filter: { email: payload.email } })
    if (!user) {
        user = await dbService.create({
            model: userModel,
            data: {
                firstName: payload.name.split(" ")[0],
                lastName: payload.name.split(" ")[1],
                email: payload.email,
                confirmEmail: payload.email_verified,
                image: payload.picture,
                provider: providerTypes.google
            }
        })
    }
    if (user.provider != providerTypes.google) {
        return next(new Error("in-valid provider", { cause: 400 }))
    }
    const access_token = generateToken({
        payload: { id: user._id, isLoggedIn: true },
        signature: user.role == roleTypes.admin ? process.env.ACCESS_TOKEN_ADMIN : process.env.ACCESS_TOKEN_USER
    })
    const refresh_token = generateToken({
        payload: { id: user._id, isLoggedIn: true },
        signature: user.role == roleTypes.admin ? process.env.REFRESH_TOKEN_ADMIN : process.env.REFRESH_TOKEN_USER,
        expiresIn: 31536000
    })
    return successResponse({ res, message: "login", data: { token: { access_token, refresh_token } } })
})

export const refreshToken = asyncHandler(async (req, res, next) => {
    const { authorization } = req.headers
    const user = await decodedToken({ authorization, tokenType: tokenTypes.refresh })
    const access_token = generateToken({
        payload: { id: user._id, isLoggedIn: true },
        signature: user.role == roleTypes.admin ? process.env.ACCESS_TOKEN_ADMIN : process.env.ACCESS_TOKEN_USER
    })
    const refresh_token = generateToken({
        payload: { id: user._id, isLoggedIn: true },
        signature: user.role == roleTypes.admin ? process.env.REFRESH_TOKEN_ADMIN : process.env.REFRESH_TOKEN_USER,
        expiresIn: 31536000
    })
    return successResponse({ res, message: "login", data: { token: { access_token, refresh_token } } })
})

export const forgotPassword = asyncHandler(async (req, res, next) => {
    const { email } = req.body
    const user = await dbService.findOne({ model: userModel, filter: { email, isDeleted: { $exists: false } } })
    if (!user) {
        return next(new Error("in-valid account", { cause: 404 }))
    }
    if (!user.confirmEmail) {
        return next(new Error("verify account please", { cause: 400 }))
    }
    emailEvent.emit(emailSubject.forgotPassword, { id: user._id, email })
    return successResponse({ res })
})

export const verifyForgotPassword = asyncHandler(async (req, res, next) => {
    const { email, code } = req.body
    const user = await dbService.findOne({ model: userModel, filter: { email, isDeleted: { $exists: false } } })
    if (!user) {
        return next(new Error("in-valid account", { cause: 404 }))
    }
    if (!user.confirmEmail) {
        return next(new Error("verify account please", { cause: 400 }))
    }
    if (!compareHash({ plainText: code, hashValue: user.forgotPasswordOTP })) {
        return next(new Error("in-valid code", { cause: 400 }))
    }
    return successResponse({ res })
})

export const resetPassword = asyncHandler(async (req, res, next) => {
    const { email, code, newPassword } = req.body
    const user = await dbService.findOne({ model: userModel, filter: { email, isDeleted: { $exists: false } } })
    if (!user) {
        return next(new Error("in-valid account", { cause: 404 }))
    }
    if (!user.confirmEmail) {
        return next(new Error("verify account please", { cause: 400 }))
    }
    if (!compareHash({ plainText: code, hashValue: user.forgotPasswordOTP })) {
        return next(new Error("in-valid code", { cause: 400 }))
    }
    await dbService.findOneAndUpdate({
        model: userModel, filter: { email }, data: {
            password: generateHash({ plainText: newPassword }), $unset: { forgotPasswordOTP: 0 },changeCredentialsTime:Date.now()
        }
    })
    return successResponse({ res })
})