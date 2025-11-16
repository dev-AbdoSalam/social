import { Router } from "express";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./user.validation.js"
import * as userService from "./service/user.service.js"
import { endPoint } from "./user.endPoint.js";
import { authentication, authorization } from "../../middleware/auth.middleware.js";
const router = Router()

router.get("/", authentication(), authorization(endPoint.profile), userService.profile)
router.get("/:profileId", authentication(), authorization(endPoint.profile), validation(validators.shareProfile), userService.shareProfile)
router.patch("/updateProfile", authentication(), authorization(endPoint.profile), validation(validators.updateProfile), userService.updateProfile)
router.patch("/updatePassword", authentication(), authorization(endPoint.profile), validation(validators.updatePassword), userService.updatePassword)
router.patch("/updateEmail", authentication(), authorization(endPoint.profile), validation(validators.updateEmail), userService.updateEmail)
router.patch("/resetEmail", authentication(), authorization(endPoint.profile), validation(validators.resetEmail), userService.resetEmail)
router.get("/profile/dashboard",authentication(),userService.dashboard)
router.patch("/:userId/changeRoles",authentication(),authorization(endPoint.changeRoles),userService.changeRoles)
export default router