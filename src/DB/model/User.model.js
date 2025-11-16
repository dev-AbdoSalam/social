import mongoose, { model, Schema, Types } from "mongoose";

export const roleTypes = { user: "user", admin: "admin" , superAdmin: "superAdmin" }
export const genderTypes = { male: "male", female: "female" }
export const providerTypes = { system: "system", google: "google" }

const userSchema = new Schema({
    firstName: { type: String, required: true, trim: true, minlength: 2, maxlength: 30 },
    lastName: { type: String, required: true, trim: true, minlength: 2, maxlength: 30 },
    email: { type: String, required: true, unique: true },
    confirmEmail: { type: Boolean, default: false },
    confirmEmailOTP: String,
    forgotPasswordOTP: String,
    updateEmailOTP: String,
    tempEmail: String,
    password: {
        type: String, required: (data) => {
            return data?.provider == providerTypes.google ? false : true
        }
    },
    role: { type: String, enum: Object.values(roleTypes), default: roleTypes.user },
    gender: { type: String, enum: Object.values(genderTypes), default: genderTypes.male },
    provider: { type: String, enum: Object.values(providerTypes), default: providerTypes.system },
    phone: String,
    image: String,
    coverImage: [String],
    DOB: Date,
    isDeleted: Date,
    changeCredentialsTime: Date,
    viewers: [{
        userId: { type: Types.ObjectId, ref: 'User' },
        time: Date
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})

userSchema.virtual("userName").set(function (value) {
    this.firstName = value.split(" ")[0]
    this.lastName = value.split(" ")[1]
}).get(function () {
    return this.firstName + " " + this.lastName
})

const userModel = mongoose.models.User || model("User", userSchema)
export default userModel