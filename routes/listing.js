const express = require("express");
const router = express.Router({mergeParams:true});
const Listing = require("../models/listing.js");//listing model
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingControllers = require("../controllers/listings.js");
const multer  = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });

router
    .route("/")
    .get(wrapAsync(listingControllers.index))
    .post( 
        isLoggedIn, 
        upload.single('listing[image]'),
        validateListing,//check the order of the middleware 
        wrapAsync(listingControllers.createListing)
    );


//New route
router.get("/new", isLoggedIn, listingControllers.renderNewForm)

router.get("/search",listingControllers.searchListing);

router
    .route("/:id")
    .get(wrapAsync(listingControllers.showListing))
    .put(
        isLoggedIn, 
        isOwner,
        validateListing,
        upload.single('listing[image]'), 
        wrapAsync(listingControllers.updateListing)
    )
    .delete( 
        isLoggedIn, 
        isOwner,
        wrapAsync( listingControllers.destroyListing)
    );



//Edit route
router.get("/:id/edit", 
    isLoggedIn,
    isOwner,
    wrapAsync( listingControllers.renderEditForm)
);

module.exports = router;