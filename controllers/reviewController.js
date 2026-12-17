import Review from "../models/review.js"
import { isAdmin } from "./userController.js"

export async function createReview(req, res) {
    if (req.user == null) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const { productId, rating, message } = req.body;

        // Get AI prediction
      
const aiResponse = await fetch(
    "http://127.0.0.1:5000/predict-text",
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            text: message
        })
    }
);

if (!aiResponse.ok) {
    throw new Error("AI prediction failed");
}

const aiResult = await aiResponse.json();


        // Save review with AI result
        const newReview = new Review({
            email: req.user.email,
            productId: productId,
            rating: Number(rating),
            message: message,

            status: aiResult.sentiment,
            
        });

        await newReview.save();

        return res.status(200).json({
            message: "Review created successfully",
            review: newReview
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Error creating review"
        });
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
export async function updateReview(req, res) {
    if (req.user == null) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const { id } = req.params;
        const { status, isAvailable } = req.body;

        // Validate status
        if (status && !["GOOD", "BAD", "NEUTRAL"].includes(status)) {
            return res.status(400).json({
                message: "Invalid review status"
            });
        }

        const updatedReview = await Review.findByIdAndUpdate(
            id,
            {
                status,
                isAvailable
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedReview) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        return res.status(200).json({
            message: "Review updated successfully",
            review: updatedReview
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error updating review",
            error: error.message
        });
    }
}