import express from "express";
import { changePassword, createUser, getAllUsers, getUserData, googleLogin, loginUser, sendOTP, updateUserData, updateUserState, verifyOTPAndResetPassword } from "../controllers/userController.js";


const userRouter = express.Router();
userRouter.post("/",createUser);
userRouter.post("/login",loginUser)

userRouter.get("/me", getUserData)
userRouter.put("/updateState",updateUserState)
userRouter.put("/", updateUserData)
userRouter.put("/password", changePassword)
userRouter.post("/google-login", googleLogin)
userRouter.post("/send-otp", sendOTP)
userRouter.post("/verify-otp", verifyOTPAndResetPassword)

userRouter.get("/:pageSize/:pageNumber",getAllUsers)

export default userRouter;