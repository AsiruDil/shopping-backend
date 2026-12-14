import Review from "../models/review.js"
import { isAdmin } from "./userController.js"

export async function createReview(req,res){
     if(req.user == null){
        res.status(401).json({
            message : "Unauthorized"
        })
    }else{
        try{


            const newReview=new Review({
                email:req.user.email,
                productId:req.body.productId,
                rating:Number(req.body.rating),
                message:req.body.message,

            })

            await newReview.save()

            res.status(200).json({
                message:"review created successfuly"
            })

        }catch(error){
            res.status(500).json({
                message:"error creating review",
                error:error
            })
        }
    }
}


export async function getAllReviews(req, res) {
	if (!isAdmin(req)) {
		res.status(403).json({ message: "Access denied. Admins only." });
		return;
	}

	try {
		const pageSize = parseInt(req.params.pageSize) || 10;
		const pageNumber = parseInt(req.params.pageNumber) || 1;

		const total = await Review.countDocuments();
		const totalPages = Math.ceil(total / pageSize);

		const reviews = await Review.find()
			.sort({ createdAt: -1 })
			.skip((pageNumber - 1) * pageSize)
			.limit(pageSize);

		res.status(200).json({
			reviews: reviews,
			totalPages: totalPages,
			total: total,
		});
	} catch (error) {
		res.status(500).json({ message: "cannot get reviews" });
	}
}

export async function getReviewsByProductId(req, res) {
	try {
		const reviews = await Review.find({
			productId: req.params.productId,
			isAvailable: true,
		}).sort({ createdAt: -1 });

		// don't expose full emails publicly
		const result = reviews.map((r) => ({
			_id: r._id,
			name: r.email.split("@")[0],
			rating: r.rating,
			message: r.message,
			createdAt: r.createdAt,
		}));

		res.status(200).json(result);
	} catch (error) {
		res.status(500).json({ message: "cannot get reviews" });
	}
}