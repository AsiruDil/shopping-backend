import express from "express";
import createOrder, { getOrders, getOverview, updateOrderStatusAndNotes } from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/",createOrder)
orderRouter.get("/overview", getOverview);
orderRouter.get("/:pageSize/:pageNumber", getOrders)
orderRouter.put("/:orderId", updateOrderStatusAndNotes)


export default orderRouter;