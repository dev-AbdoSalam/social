import { customAlphabet } from "nanoid";
import { EventEmitter } from "node:events";
import { generateHash } from "../security/hash.security.js";
import * as dbService from "../../DB/db.service.js"
import userModel from "../../DB/model/User.model.js";
import { emailTemplate } from "../email/template/email.template.js";
import { sendEmail } from "../email/send.email.js";
export const emailEvent = new EventEmitter()

export const emailSubject = {
    confirmEmail: "confirmEmail",
    forgotPassword: "forgotPassword",
    updateEmail: "updateEmail",
}

export const sendCode = async ({ data = {}, subject = emailSubject.confirmEmail } = {}) => {
    const { id, email } = data
    const OTP = customAlphabet("0123456789", 4)()
    const hashOTP = generateHash({ plainText: OTP })
    let updateData = ""
    switch (subject) {
        case emailSubject.confirmEmail:
            updateData = { confirmEmailOTP: hashOTP }
            break;
        case emailSubject.forgotPassword:
            updateData = { forgotPasswordOTP: hashOTP }
            break;
        case emailSubject.updateEmail:
            updateData = { updateEmailOTP: hashOTP }
            break;
        default:
            break;
    }
    await dbService.findOneAndUpdate({ model: userModel, filter: { _id: id }, data: updateData })
    const html = emailTemplate({ code: OTP })
    await sendEmail({ to: email, subject, html })
}

emailEvent.on(emailSubject.confirmEmail, async (data) => {
    return await sendCode({ data })
})
emailEvent.on(emailSubject.forgotPassword, async (data) => {
    return await sendCode({ data, subject: emailSubject.forgotPassword })
})
emailEvent.on(emailSubject.updateEmail, async (data) => {
    return await sendCode({ data, subject: emailSubject.updateEmail })
})