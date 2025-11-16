import { Router } from "express";
import * as postService from "./service/post.service.js"
import { authentication, authorization } from './../../middleware/auth.middleware.js';
import { validation } from './../../middleware/validation.middleware.js';
import * as validators from "./post.validation.js"
import { endPoint } from "./post.endPoint.js";
import { fileValidation, uploadFileCloud } from "../../utils/cloud/cloud.multer.js";
import commentController from "../comment/comment.controller.js"
const router = Router()

router.use("/:postId/comment", commentController)

router.post(
    "/",
    authentication(),
    authorization(endPoint.createPost),
    uploadFileCloud(fileValidation.image).array("attachments"),
    validation(validators.createPost),
    postService.createPost
)
router.patch(
    "/:postId",
    authentication(),
    authorization(endPoint.updatedPost),
    uploadFileCloud(fileValidation.image).array("attachments"),
    validation(validators.updatedPost),
    postService.updatedPost
)
router.patch(
    "/:postId/like",
    authentication(),
    authorization(endPoint.likePost),
    validation(validators.likePost),
    postService.likePost
)
router.delete(
    "/:postId/freeze",
    authentication(),
    authorization(endPoint.freezePost),
    validation(validators.freezePost),
    postService.freezePost
)
router.patch(
    "/:postId/unfreeze",
    authentication(),
    authorization(endPoint.freezePost),
    validation(validators.freezePost),
    postService.unfreezePost
)

router.get(
    "/getPost",
    // authentication(),
    postService.getPost
)
export default router