const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");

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
        console.log("CREATE LISTING CONTROLLER REACHED");
        let {location, country} = req.body.listing;
        let mapToken = process.env.MAP_KEY;
        const response = await fetch(
            `https://api.geoapify.com/v1/geocode/search?text=${location}%20${country}&format=json&apiKey=${mapToken}`
        );

        const data = await response.json();
        console.log(data);
        const { lat, lon } = data.results[0];

        // console.log(lat, lon);

        let url = req.file.secure_url; // does not check whether file was actually uploaded????
        let filename = req.file.public_id
        
        const newListing =  await new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = {url, filename}; 
        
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
        req.flash("Success",  "Lisitng Successfully Edited!!");
        let originalIamgeUrl = listing.image.url;// missing image hanlde it
        originalIamgeUrl = originalIamgeUrl.replace("/upload", "/upload/w_200");

        res.render("./listings/edit.ejs",{ listing, originalIamgeUrl });
    }

module.exports.updateListing = async (req,res) =>{
        const{id} = req.params;
        let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});

        if(typeof req.file !== "undefined"){
            let url = req.file.secure_url;//??
            let filename = req.file.public_id;
            listing.image = {url, filename};
            await listing.save();
        }
        
        req.flash("Success",  "Lisitng Successfully Updated!!");
        res.redirect(`/listings/${id}`);
        }

module.exports.destroyListing = async (req,res) =>{
        let {id} = req.params;
        const dltlisting = await Listing.findByIdAndDelete(id);
        console.log(dltlisting);
        req.flash("Success",  "Lisitng Successfully Deleted!!");
        res.redirect("/listings");
    }
    