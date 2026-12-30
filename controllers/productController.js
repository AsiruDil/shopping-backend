import Product from "../models/product.js";
import { isAdmin } from "../controllers/userController.js"
import Order from "../models/order.js";

export async function createProduct(req, res) {
	if (!isAdmin(req)) {
		res.status(403).json({
			message: "Access denied. Admins only.",
		});
		return;
	}

	try {
		const existingProduct = await Product.findOne({
			productId: req.body.productId,
		});
 
		if (existingProduct != null) {
			res.status(400).json({
				message: "Product with this productId already exists.",
			});
			return;
		}

		const newProduct = new Product({
			productId: req.body.productId,
			name: req.body.name,
			altNames: req.body.altNames,
			price: req.body.price,
			labelledPrice: req.body.labelledPrice,
			description: req.body.description,
			images: req.body.images,
			brand: req.body.brand,
			model: req.body.model,
			category: req.body.category,
			stock: req.body.stock,
		});

		await newProduct.save();

		res.status(201).json({
			message: "Product created successfully.",
		});
	} catch (error) {
		res.status(500).json({
			message: "Error creating product",
		});
	}
}

export async function getAllProducts(req, res) {
    
	try {
		if (isAdmin(req)) {
			const products = await Product.find().sort({ createdAt: -1  });

			res.json(products);
		}else {
            const products = await Product.find({ isAvailable: true });
            res.json(products);
        }
	} catch (error) {
		res.status(500).json({
			message: "Error fetching products",
		});
	}
}

export async function deleteProduct(req, res) {
    if (!isAdmin(req)) {
        res.status(403).json({
            message: "Access denied. Admins only.",
        });
        return;
    }

    try{

        await Product.deleteOne({
            productId : req.params.productId
        })
        res.json({
            message: "Product deleted successfully.",
        });
        
    }catch(error){
        res.status(500).json({
            message: "Error deleting product",
        });
    }
}

export async function updateProduct(req,res){
    if (!isAdmin(req)) {
        res.status(403).json({
            message: "Access denied. Admins only.",
        });
        return;
    }

    try{

        await Product.updateOne({
            productId : req.params.productId
        },{
            name : req.body.name,
            altNames : req.body.altNames,
            price : req.body.price,
            labelledPrice : req.body.labelledPrice,
            description : req.body.description,
            images : req.body.images,
            brand : req.body.brand,
            model : req.body.model,
            category : req.body.category,
            stock : req.body.stock,
            isAvailble : req.body.isAvailble
        })

        res.json({
            message: "Product updated successfully."
        });
    }catch(error){
        res.status(500).json({
            message: "Error updating product",
        });
    }
}

export async function getProductById(req,res){
    try{
        const product = await Product.findOne({
            productId : req.params.productId
        })
        if(product == null){
            res.status(404).json({
                message : "Product not found"
            })
        }else{
            if(product.isAvailable){
                res.json(product)
            }else{
                if(isAdmin(req)){
                    res.json(product)
                }else{
                    res.status(403).json({
                        message : "Access denied. Admins only."
                    })
                }
            }
        }   
    }catch(error){
        res.status(500).json({
            message: "Error fetching product",
        });
    }
}

export async function getProductWithPageNumber(req,res){
    try{
        
        const pageNumberInString = req.params.pageNumber || "1"

        const pageSize = 5
        const pageNumber = parseInt(pageNumberInString) //12
        if(isAdmin(req)){
        const productCount=await Product.countDocuments();
        const totalPages = Math.ceil(productCount / pageSize)
         const products = await Product.find().sort({  createdAt: -1  }).skip( (pageNumber -1) * pageSize ).limit(pageSize)

            res.status(200).json({
                products : products,
                totalPages : totalPages,
                total : productCount
            })
        }else{
        const pageSize = 24
        const productCount=await Product.countDocuments({isAvailable:true});
        const totalPages = Math.ceil(productCount / pageSize)
         const products = await Product.find({isAvailable:true}).sort({ productId : 1 }).skip( (pageNumber -1) * pageSize ).limit(pageSize)

            res.status(200).json({
                products : products,
                totalPages : totalPages,
                total : productCount
            })
            
        }
       
        

      

       

    }catch(error){
        console.log(error)
        res.status(500).json({
            message : "Error fetching orders"
        })
    }
}

export async function getBestSelling(req, res) {
    try {

        const products = await Order.aggregate([
            {
                $match: {
                    status: { $ne: "Cancelled" }
                }
            },
            {
                $unwind: "$items"
            },
            {
                $group: {
                    _id: "$items.product.productId",
                    totalSold: {
                        $sum: "$items.quantity"
                    }
                }
            },
            {
                $sort: {
                    totalSold: -1
                }
            },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "productId",
                    as: "product"
                }
            },
            {
                $unwind: "$product"
            },
            {
                $match: {
                    "product.isAvailable": true
                }
            },
            {
                $limit: 6
            },
            {
                $replaceRoot: {
                    newRoot: "$product"
                }
            }
        ]);

        res.json(products);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Error fetching best selling products"
        });
    }
}

export async function getFlashDeals(req,res){
    try{

        const products =await Product.find({isAvailable:true,
            $expr:{
                $lt:["$price", "$labelledPrice"]
            }
        }).sort({ createdAt: -1 }).limit(6);
        res.json(products)

    }catch(error){
           res.status(500).json({
            message: "Error fetching products",
        });
    }
}


export async function getRelatedProducts(req,res){
    try{

        const products =await Product.find({isAvailable:true}).limit(4);
        res.json(products)

    }catch(error){
           res.status(500).json({
            message: "Error fetching products",
        });
    }
}

export async function searchProducts(req, res) {
    try {
        const query = req.params.query;

        // Pagination
        const pageNumberInString = req.params.pageNumber || "1";
        const pageSize = 5;
        const pageNumber = parseInt(pageNumberInString);

        // Search condition
        const searchCondition = {
            $or: [
                { name: { $regex: query, $options: "i" } },
                { description: { $regex: query, $options: "i" } },
                {
                    altNames: {
                        $elemMatch: { $regex: query, $options: "i" }
                    }
                }
            ]
        };

        // Count only searched products
        const productCount = await Product.countDocuments(searchCondition);

        const totalPages = Math.ceil(productCount / pageSize);

        // Get searched products with pagination
        const products = await Product.find(searchCondition)
            .sort({ productId: 1 })
            .skip((pageNumber - 1) * pageSize)
            .limit(pageSize);

        res.status(200).json({
            products: products,
            totalPages: totalPages,
            total: productCount
        });

    } catch (error) {
        res.status(500).json({
            message: "Error searching products",
        });
    }
}


export async function getProductWithPageNumberAndCatetogy(req,res){
    try{
        const category=req.params.category;
        const pageNumberInString = req.params.pageNumber || "1"

        const pageNumber = parseInt(pageNumberInString) //12
        
        const pageSize = 24
        const productCount=await Product.countDocuments({isAvailable:true, category:category});
        const totalPages = Math.ceil(productCount / pageSize)
         const products = await Product.find({isAvailable:true,
            category:category
         }).sort({ productId : 1 }).skip( (pageNumber -1) * pageSize ).limit(pageSize)

            res.status(200).json({
                products : products,
                totalPages : totalPages,
                total : productCount
            })
              

    }catch(error){
        console.log(error)
        res.status(500).json({
            message : "Error fetching orders"
        })
    }
}