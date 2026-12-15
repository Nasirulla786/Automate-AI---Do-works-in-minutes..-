import express from "express"
import { CurrentUser, login, logout } from "../controllers/auth.controller.js"
import isAuthenticated from "../middleware/isAuth.js"
const authRouter = express.Router()


authRouter.post("/login",login)
authRouter.get("/logout",logout)
authRouter.get("/current-user", isAuthenticated ,CurrentUser)

export default authRouter
