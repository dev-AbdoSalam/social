import joi from 'joi';
import { generalFields } from '../../middleware/validation.middleware.js';

export const signup = joi.object().keys({
    firstName: generalFields.firstName.required(),
    lastName: generalFields.lastName.required(),
    email: generalFields.email.required(),
    password: generalFields.password.required(),
    confirmPassword: generalFields.confirmPassword.valid(joi.ref("password")).required(),
}).required()

export const confirmEmail = joi.object().keys({
    email: generalFields.email.required(),
    code: generalFields.code.required()
}).required()

export const login = joi.object().keys({
    email: generalFields.email.required(),
    password: generalFields.password.required()
}).required()

export const forgotPassword = joi.object().keys({
    email: generalFields.email.required()
}).required()

export const verifyForgotPassword = joi.object().keys({
    email: generalFields.email.required(),
    code: generalFields.code.required(),
}).required()

export const resetPassword = joi.object().keys({
    email: generalFields.email.required(),
    code: generalFields.code.required(),
    newPassword: generalFields.password.required(),
    confirmPassword: generalFields.confirmPassword.valid(joi.ref("newPassword")).required(),
}).required()
