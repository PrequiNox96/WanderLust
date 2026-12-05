const Listing = require("./models/listing");
const Review = require("./models/reviews.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema, reviewSchema} = require("./schema.js");

module.exports.isLoggedIn = (req,res, next) =>{   // passport have the control 
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must login first");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async (req, res, next) =>{// why no wrapAsync????
        const{id} = req.params;// what if id is not valid then listing is also not valid na 
        const listing = await Listing.findById(id);
        if(!listing.owner._id.equals(res.locals.currUser._id)){
            req.flash("error", "You don't have the permission");
            return res.redirect(`/listings/${id}`);
        }
        next();
}

module.exports.validateListing = (req,res,next) =>{
    let { error } = listingSchema.validate(req.body);
        if(error){// const errMsg????
            errMsg = error.details.map((el)=>el.message).join(" ");// instead of error we do this as it give more accurate message
            throw new ExpressError(400, errMsg);
        }else{
            next();
        }
};

module.exports.validateReview = (req,res,next) =>{
    let { error } = reviewSchema.validate(req.body);
        if(error){
            errMsg = error.details.map((el)=>el.message).join(" ");// instead of error we do this as it give more accurate message
            throw new ExpressError(400, errMsg);
        }else{
            next();
        }
};

module.exports.isReviewAuthor = async (req, res, next) =>{// y not wrapAsync???
        const{id, reviewId} = req.params;// what if reviewid doesnot exist????
        const review = await Review.findById(reviewId);
        if(!review.author._id.equals(res.locals.currUser._id)){
            req.flash("error", "You don't have the permission");
            return res.redirect(`/listings/${id}`);
        }
        next();
}