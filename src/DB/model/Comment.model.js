import mongoose, { model, Schema, Types } from "mongoose";

const commentSchema = new Schema({
    content: {
        type: String, trim: true, minlength: 3, maxlength: 50000, required: function () {
            return this.attachments ? false : true
        }
    },
    attachments: [{ secure_url: String, public_id: String }],
    postId: { type: Types.ObjectId, ref: "Post", required: true },
    commentId: { type: Types.ObjectId, ref: "Comment" },
    createdBy: { type: Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: Types.ObjectId, ref: "User" },
    deletedBy: { type: Types.ObjectId, ref: "User" },
    likes: [{ type: Types.ObjectId, ref: "User" }],
    tags: [{ type: Types.ObjectId, ref: "User" }],
    isDeleted: Date
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
})

commentSchema.virtual("replay", {
    localField: "_id",
    foreignField: "commentId",
    ref: "Comment",
    justOne: true
})

const commentModel = mongoose.models.Comment || model("Comment", commentSchema)
export default commentModel