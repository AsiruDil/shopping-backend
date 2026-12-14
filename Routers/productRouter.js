import express from "express";
import { createProduct, deleteProduct, getAllProducts, getBestSelling, getFlashDeals, getProductById, getProductWithPageNumber, getProductWithPageNumberAndCatetogy, getRelatedProducts, searchProducts, updateProduct } from "../controllers/productController.js";

const productRouter = express.Router();

productRouter.get("/", getAllProducts)


//best Selling products
productRouter.get("/bestSelling",getBestSelling)
//flash deals
productRouter.get("/flashDeals",getFlashDeals)
//relatedProducts
productRouter.get("/related",getRelatedProducts)
//get product with category
productRouter.get("/category/:pageNumber/:category",getProductWithPageNumberAndCatetogy)

productRouter.get("/search/:query/:pageNumber", searchProducts);

productRouter.get("/all/:pageNumber",getProductWithPageNumber)
productRouter.post("/", createProduct)



productRouter.delete("/:productId",deleteProduct)
productRouter.put("/:productId", updateProduct)
productRouter.get("/:productId", getProductById)


export default productRouter;