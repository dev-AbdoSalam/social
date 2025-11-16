import { asyncHandler } from "../utils/response/error.js"
import { decodedToken, tokenTypes } from "../utils/security/token.security.js"

export const authentication = () => {
    return asyncHandler(async (req, res, next) => {
        const { authorization } = req.headers
        req.user = await decodedToken({ authorization, tokenType: tokenTypes.access, next })
        return next()
    })
}


export const authorization = (accessRoles = []) => {
    return asyncHandler(async (req, res, next) => {
        if (!accessRoles.includes(req.user.role)) {
            return next(new Error("un authorized account", { cause: 403 }))
        }
        return next()
    })
}
