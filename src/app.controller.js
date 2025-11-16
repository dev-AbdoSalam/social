import { connectionDB } from "./DB/connectionDB.js"
import { globalErrorHandling } from "./utils/response/error.js"
import authController from "./modules/auth/auth.controller.js"
import userController from "./modules/user/user.controller.js"
import postController from "./modules/post/post.controller.js"
import cors from "cors"
import rateLimit from "express-rate-limit"
import helmet from "helmet"
const limiter = rateLimit({
    limit: 2,
    windowMs: 2 * 60 * 1000,
    handler: (req, res, next) => {
        return next(new Error("game over", { cause: 429 }))
    }
})
export const bootstarp = (app, express) => {
    app.use(cors())
    app.use(helmet())
    app.use("/auth", limiter)
    app.use(express.json())

    // routing
    app.get('/', (req, res) => res.send('Hello World!'))
    app.use("/auth", authController)
    app.use("/user", userController)
    app.use("/post", postController)
    app.use(globalErrorHandling)

    // DB
    connectionDB()
}