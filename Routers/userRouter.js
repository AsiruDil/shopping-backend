import express from "express";
import { changePassword, createUser, getAllUsers, getUserData, loginUser, updateUserData, updateUserState } from "../controllers/userController.js";


const userRouter = express.Router();
userRouter.post("/",createUser);
userRouter.post("/login",loginUser)

userRouter.get("/me", getUserData)
userRouter.put("/updateState",updateUserState)
userRouter.put("/", updateUserData)
userRouter.put("/password", changePassword)

userRouter.get("/:pageSize/:pageNumber",getAllUsers)

export default userRouter;