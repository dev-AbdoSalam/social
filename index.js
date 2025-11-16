import express from 'express'
import { bootstarp } from './src/app.controller.js'
import path from "node:path"
import * as dotenv from "dotenv"
dotenv.config({ path: path.resolve("./src/config/.env.dev") })
const app = express()
const port = process.env.PORT
bootstarp(app, express)
app.listen(port, () => console.log(`Example app listening on port ${port}!`))