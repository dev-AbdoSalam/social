import { roleTypes } from "../../DB/model/User.model.js";

export const endPoint = {
    createPost: [roleTypes.user],
    updatedPost: [roleTypes.user],
    likePost: [roleTypes.user],
    freezePost: [roleTypes.user, roleTypes.admin],
}