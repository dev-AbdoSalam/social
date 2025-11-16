import { roleTypes } from "../../DB/model/User.model.js";

export const endPoint = {
    profile: Object.values(roleTypes),
    changeRoles: [roleTypes.superAdmin, roleTypes.admin],

}