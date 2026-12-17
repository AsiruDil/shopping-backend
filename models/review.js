import mongoose from "mongoose";

const reviewSchema=new mongoose.Schema({
     email : {
         type : String,
         required : true,
           
        },
    productId:{
        type:String,
        required:true
    },

    rating:{
        type:Number,
        default:0
    },
    message:{
        type:String,
        required:true,
    },
    isAvailable:{
        type:Boolean,
        default:true
    },
    status:{
        type:String,
        enum: ["GOOD", "BAD", "NEUTRAL"],
        default: "NEUTRAL"
    }

},
{ timestamps: true }
)

const Review=mongoose.model("Review",reviewSchema)
export default Review;