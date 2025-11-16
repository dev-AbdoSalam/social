import { Router } from "express";
import { authentication, authorization } from "../../middleware/auth.middleware.js";
import { endPoint } from "./comment.endPoint.js";
import { fileValidation, uploadFileCloud } from "../../utils/cloud/cloud.multer.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./comment.validation.js"
import * as commentService from "./service/comment.service.js"
const router = Router({
    mergeParams: true
})

router.post(
    "/",
    authentication(),
    authorization(endPoint.createComment),
    uploadFileCloud(fileValidation.image).array("attachments"),
    validation(validators.createComment),
    commentService.createComment
)
router.post(
    "/:commentId",
    authentication(),
    authorization(endPoint.createComment),
    uploadFileCloud(fileValidation.image).array("attachments"),
    validation(validators.createComment),
    commentService.createComment
)
router.patch(
    "/:commentId",
    authentication(),
    authorization(endPoint.updateComment),
    uploadFileCloud(fileValidation.image).array("attachments"),
    validation(validators.updateComment),
    commentService.updateComment
)
router.patch(
    "/:commentId/like",
    authentication(),
    authorization(endPoint.likeComment),
    validation(validators.likeComment),
    commentService.likeComment
)
router.delete(
    "/:commentId/freeze",
    authentication(),
    authorization(endPoint.freezeComment),
    validation(validators.freezeComment),
    commentService.freezeComment
)
router.patch(
    "/:commentId/unfreeze",
    authentication(),
    authorization(endPoint.freezeComment),
    validation(validators.freezeComment),
    commentService.unfreezeComment
)

export default router