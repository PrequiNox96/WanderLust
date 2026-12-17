const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");
const { cloudinary } = require("../cloudConfig");
const { getListingImage, getThumbnailUrl, isCloudinaryImage } = require("../utils/listingImage");

module.exports.index = async (req,res) =>{
        const allListings = await Listing.find({});
        res.render("./listings/index.ejs",{allListings});
    }

module.exports.renderNewForm = (req,res) => {
        res.render("./listings/new.ejs");
}

module.exports.showListing = async (req,res) =>{
        let {id} = req.params;
        const listing = await Listing.findById(id)
        .populate({path : "reviews", populate: {path: "author"}})
        .populate("owner");
        if(!listing){
            req.flash("error", "Listing Does not Exists");
            return res.redirect("/listings");   
        };
        res.render("./listings/show.ejs", { listing })
    }

module.exports.createListing = async (req,res) =>{
        let {location, country} = req.body.listing;
        let mapToken = process.env.MAP_KEY;
        if (!mapToken) {
            throw new ExpressError(
                503,
                "Geocoding service is currently unavailable. Please try again later."
            );
        }
        let response;
        try {
            const queryText = encodeURIComponent(`${location} ${country}`);
            response = await fetch(
                `https://api.geoapify.com/v1/geocode/search?text=${queryText}&format=json&apiKey=${mapToken}`
            );
        } catch (err) {
            console.error("Geoapify request failed:", err.name || "NetworkError");
            throw new ExpressError(
                503,
                "Geocoding service is currently unavailable. Please try again later."
            );
        }
// HTTP request check
        if (!response.ok) {
            console.error("Geoapify HTTP error:", response.status);
            if (response.status === 401 || response.status === 403) {
                throw new ExpressError(
                    503,
                    "Geocoding service is currently unavailable. Please try again later."
                );
            }
            if (response.status === 429) {
                throw new ExpressError(
                    503,
                    "Geocoding service is busy right now. Please try again shortly."
                );
            }
            throw new ExpressError(
                502,
                "Unable to verify the listing location right now. Please try again."
            );
        }
//Parsing into JSON
        let data;
        try {
            data = await response.json();
        } catch (err) {
            console.error("Geoapify JSON parse failed:", err.name || "ParseError");
            throw new ExpressError(
                503,
                "Geocoding service is currently unavailable. Please try again later."
            );
        }

        if (!data || !Array.isArray(data.results) || data.results.length === 0) {
            throw new ExpressError(
                400,
                "We couldn't find that location. Please check the city and country and try again."
            );
        }

        const { lat, lon } = data.results[0];
        if (typeof lat !== "number" || typeof lon !== "number" || !Number.isFinite(lat) || !Number.isFinite(lon)) {
            console.error("Geoapify returned invalid coordinates");
            throw new ExpressError(
                502,
                "Received invalid location coordinates from the geocoding service."
            );
        }

        const uploadedImage = req.file
            ? {
                  url: req.file.secure_url || req.file.path,
                  filename: req.file.public_id || req.file.filename,
              }
            : null;

        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = getListingImage(uploadedImage);
        
        newListing.geometry = {
            type: "Point",
            coordinates: [lon, lat]
        }
        let savedLis = await newListing.save();
        console.log(savedLis.geometry);
        req.flash("Success",  "New Lisitng Successfully Created!!");
        res.redirect("/listings");
        
    }

module.exports.searchListing  = async(req,res) =>{
    let {q} = req.query;
    const allListings = await Listing.find({country: {$regex: q, $options:'i'}});
    console.log(allListings);//Y?? need validtions as well
    res.render("./listings/index.ejs",{allListings});
    
}

module.exports.renderEditForm = async (req,res) =>{
        let {id} = req.params;
        const listing = await Listing.findById(id);
        if(!listing){
            req.flash("error", "Listing Does not Exists");
            return res.redirect("/listings");   
        };
        // req.flash("Success",  "Lisitng Successfully Edited!!");
        let originalIamgeUrl = getThumbnailUrl(listing, 200);

        res.render("./listings/edit.ejs",{ listing, originalIamgeUrl });
    }

module.exports.updateListing = async (req,res) =>{
        const{id} = req.params;
        let listing = await Listing.findByIdAndUpdate(
            id,
            { ...req.body.listing },
            { runValidators: true }
        );

        if (!listing) {
            req.flash("error", "Listing Does not Exists");
            return res.redirect("/listings");
        }

        if (req.file) {
            const oldImage = listing.image
                ? { url: listing.image.url, filename: listing.image.filename }
                : null;

            const url = req.file.secure_url || req.file.path;
            const filename = req.file.public_id || req.file.filename;
            listing.image = { url, filename };
            await listing.save();

            if (isCloudinaryImage(oldImage) && oldImage.filename !== filename) {
                let isShared = true;
                try {
                    isShared = Boolean(
                        await Listing.exists({
                            _id: { $ne: listing._id },
                            "image.filename": oldImage.filename,
                        })
                    );
                } catch (err) {
                    console.error(
                        `Failed to check shared references for image ${oldImage.filename}:`,
                        err
                    );
                }

                if (!isShared) {
                    try {
                        const destroyResult = await cloudinary.uploader.destroy(oldImage.filename);
                        const result = destroyResult && destroyResult.result;

                        if (result === "ok") {
                            // Old Cloudinary asset deleted
                        } else if (result === "not found") {
                            console.info(
                                `Old Cloudinary image already absent (${oldImage.filename})`
                            );
                        } else {
                            console.warn(
                                `Unexpected Cloudinary destroy result for ${oldImage.filename}:`,
                                destroyResult
                            );
                        }
                    } catch (err) {
                        console.error(
                            `Failed to delete old Cloudinary image ${oldImage.filename}:`,
                            err
                        );
                    }
                }
            }
        }
        
        req.flash("Success",  "Lisitng Successfully Updated!!");
        res.redirect(`/listings/${id}`);
        }

module.exports.destroyListing = async (req,res) =>{
        let {id} = req.params;
        const dltlisting = await Listing.findByIdAndDelete(id);

        if (!dltlisting) {
            req.flash("error", "Listing Does not Exists");
            return res.redirect("/listings");
        }

        if (isCloudinaryImage(dltlisting.image)) {
            let isShared = true;
            try {
                isShared = Boolean(
                    await Listing.exists({
                        _id: { $ne: dltlisting._id },
                        "image.filename": dltlisting.image.filename,
                    })
                );
            } catch (err) {
                console.error(
                    `Failed to check shared references for image ${dltlisting.image.filename}:`,
                    err
                );
            }

            if (!isShared) {
                try {
                    const destroyResult = await cloudinary.uploader.destroy(
                        dltlisting.image.filename
                    );
                    const result = destroyResult && destroyResult.result;

                    if (result === "ok") {
                        // Cloudinary asset deleted
                    } else if (result === "not found") {
                        console.info(
                            `Cloudinary image already absent (${dltlisting.image.filename})`
                        );
                    } else {
                        console.warn(
                            `Unexpected Cloudinary destroy result for ${dltlisting.image.filename}:`,
                            destroyResult
                        );
                    }
                } catch (err) {
                    console.error(
                        `Failed to delete Cloudinary image ${dltlisting.image.filename}:`,
                        err
                    );
                }
            }
        }

        req.flash("Success",  "Lisitng Successfully Deleted!!");
        res.redirect("/listings");
    }
    