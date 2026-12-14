import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors"
import userRouter from "./Routers/userRouter.js";
import authenticateUser from "./middlewares/authentication.js";
import productRouter from "./Routers/productRouter.js";
import orderRouter from "./Routers/orderRouter.js";
import reviewRouter from "./Routers/reviewRouter.js";



dotenv.config()
let app=express();

const mongodbURI = process.env.MONGO_URI

mongoose.connect(mongodbURI).then(
    ()=>{
        console.log("connected to MongoDb");
    }
)
app.use(cors());
app.use(express.json());
app.use(authenticateUser);

app.use("/api/users",userRouter);
app.use("/api/products",productRouter);
app.use("/api/orders",orderRouter);
app.use("/api/reviews",reviewRouter)

app.listen(3000,()=>{
    console.log("Server running on port 3000")
})   