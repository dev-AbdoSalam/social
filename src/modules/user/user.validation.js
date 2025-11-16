import joi from "joi"
import { generalFields } from "../../middleware/validation.middleware.js"


export const shareProfile = joi.object().keys({
    profileId: generalFields.id.required()
}).required()

export const updateProfile = joi.object().keys({
    firstName: generalFields.firstName,
    lastName: generalFields.lastName,
    phone: generalFields.phone,
    DOB: joi.date().less("now")
}).required()

export const updatePassword = joi.object().keys({
    oldPassword: generalFields.password.not(joi.ref("newPassword")).required(),
    newPassword: generalFields.password.required(),
    confirmPassword: generalFields.confirmPassword.valid(joi.ref("newPassword")).required()
}).required()

export const updateEmail = joi.object().keys({
    email: generalFields.email.required()
}).required()

export const resetEmail = joi.object().keys({
    oldCode: generalFields.code.required(),
    newCode: generalFields.code.required()
}).required()