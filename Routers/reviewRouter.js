import express from "express"
import { createReview, getAllReviews, getReviewsByProductId, updateReview } from "../controllers/reviewController.js";
const reviewRouter = express.Router();

reviewRouter.post("/",createReview)
reviewRouter.get("/product/:productId", getReviewsByProductId);
reviewRouter.get("/:pageSize/:pageNumber",getAllReviews);
reviewRouter.put("/:id", updateReview);

export default reviewRouter;