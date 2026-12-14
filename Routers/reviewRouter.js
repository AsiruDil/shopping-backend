import express from "express"
import { createReview, getAllReviews, getReviewsByProductId } from "../controllers/reviewController.js";
const reviewRouter = express.Router();

reviewRouter.post("/",createReview)
reviewRouter.get("/product/:productId", getReviewsByProductId);
reviewRouter.get("/:pageSize/:pageNumber",getAllReviews);

export default reviewRouter;