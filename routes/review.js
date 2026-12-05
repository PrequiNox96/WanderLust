const express = require("express");
const router = express.Router({mergeParams: true});
const Review = require("../models/reviews.js");//reviews model
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");//listing model
const {validateReview, isLoggedIn, isReviewAuthor} = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");


//Reviews
//Post Route
router.post("/", 
    isLoggedIn,
    validateReview, 
    wrapAsync(reviewController.createReview)
);

//DELETE REVIEW
router.delete("/:reviewId", 
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewController.destroyReview)
);

module.exports = router;