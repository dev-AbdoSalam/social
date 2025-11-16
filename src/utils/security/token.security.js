import jwt from "jsonwebtoken"
import userModel, { roleTypes } from "../../DB/model/User.model.js"
import * as dbService from "../../DB/db.service.js"

export const tokenTypes = {
    access: "access",
    refresh: "refresh"
}
export const decodedToken = async ({ authorization = {}, tokenType = tokenTypes.access, next = {} } = {}) => {
    const [bearer, token] = authorization?.split(" ") || []
    if (!bearer || !token) {
        return next(new Error("in-valid token components", { cause: 404 }))
    }
    let accessToken = ""
    let refreshToken = ""
    switch (bearer) {
        case roleTypes.user:
            accessToken = process.env.ACCESS_TOKEN_USER
            refreshToken = process.env.REFRESH_TOKEN_USER
            break;
        case roleTypes.admin:
            accessToken = process.env.ACCESS_TOKEN_ADMIN
            refreshToken = process.env.REFRESH_TOKEN_ADMIN
            break;
        default:
            break;
    }
    const decoded = verifyToken({ token, signature: tokenType == tokenTypes.access ? accessToken : refreshToken })
    if (!decoded?.id) {
        return next(new Error("in-valid token payload", { cause: 404 }))
    }
    const user = await dbService.findOne({ model: userModel, filter: { _id: decoded.id } })
    if (user.changeCredentialsTime?.getTime() >= decoded.iat * 1000) {
        return next(new Error("in-valid credentialsTime", { cause: 401 }))
    }
    return user
}

export const generateToken = ({ payload = {}, signature = process.env.SIGNATURE_TOKEN, expiresIn = parseInt(process.env.EXPIRESIN) } = {}) => {
    const token = jwt.sign(payload, signature, { expiresIn })
    return token
}
export const verifyToken = ({ token = {}, signature = process.env.SIGNATURE_TOKEN } = {}) => {
    const decoded = jwt.verify(token, signature)
    return decoded
}