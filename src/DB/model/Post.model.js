import mongoose, { model, Schema, Types } from "mongoose";

const postSchema = new Schema({
    content: {
        type: String, trim: true, minlength: 3, maxlength: 50000, required: function () {
            return this.attachments ? false : true
        }
    },
    attachments: [{ secure_url: String, public_id: String }],
    createdBy: { type: Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: Types.ObjectId, ref: "User" },
    deletedBy: { type: Types.ObjectId, ref: "User" },
    likes: [{ type: Types.ObjectId, ref: "User" }],
    tags: [{ type: Types.ObjectId, ref: "User" }],
    isDeleted: Date
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true }
})

postSchema.virtual("comments", {
    localField: "_id",
    foreignField: "postId",
    ref: "Comment",
    justOne: true
})



const postModel = mongoose.models.Post || model("Post", postSchema)
export default postModel