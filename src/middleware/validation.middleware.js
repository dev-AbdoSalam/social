import joi from "joi"
import { Types } from "mongoose"

export const validationId = (value, helper) => {
    return Types.ObjectId.isValid(value) ? true : helper.message("in-valid object id")
}

export const fileObj = {
    fieldname: joi.string().valid("attachments"),
    originalname: joi.string(),
    encoding: joi.string(),
    mimetype: joi.string(),
    destination: joi.string(),
    filename: joi.string(),
    path: joi.string(),
    size: joi.number()
}

export const generalFields = {
    firstName: joi.string().trim().min(2).max(30),
    lastName: joi.string().trim().min(2).max(30),
    email: joi.string().email({ minDomainSegments: 2, maxDomainSegments: 3, tlds: { allow: ["com"] } }),
    password: joi.string().pattern(new RegExp(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/)),
    confirmPassword: joi.string(),
    phone: joi.string().pattern(new RegExp(/^(002|\+2)?01[0125][0-9]{8}$/)),
    code: joi.string().pattern(new RegExp(/^\d{4}$/)),
    DOB: joi.date().less("now"),
    id: joi.string().custom(validationId),
    fileObj,
    file: joi.object().keys(fileObj)
}

export const validation = (schema) => {
    return (req, res, next) => {
        const inputs = { ...req.body, ...req.params, ...req.query }
        if (req.file || req.files?.length) {
            inputs.file = req.file || req.files
        }
        const validationResult = schema.validate(inputs, { abortEarly: false })
        if (validationResult.error) {
            return res.status(400).json({ message: "error validation", Details: validationResult.error.details })
        }
        return next()
    }
}