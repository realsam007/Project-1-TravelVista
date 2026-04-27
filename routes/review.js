const express=require('express');
const router = express.Router({ mergeParams: true }); 
const Listing = require('../models/listing')
const wrapAsync = require('../utils/wrapAsync')
const ExpressError = require('../utils/ExpressError');
const {listingSchema} = require('../schema.js');
const {reviewSchema} = require('../schema.js');
const Review = require('../models/review.js');
const {validateReview, isLoggedIn,isReviewAuthor}=require('../_middleware.js');

const reviewController=require('../controllers/reviews.js');




//Reviews
//Post review Route
router.post('/',isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

//Delete Review Route
router.delete("/:reviewId",isLoggedIn,isReviewAuthor, wrapAsync(reviewController.destroyReview));
module.exports=router