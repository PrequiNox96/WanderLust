// Getting envirnoment variables
if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
}

// Validate required startup environment variables before loading app modules
const requiredEnvVars = ["ATLAS_URL", "SECRET"];
const missingRequiredEnv = requiredEnvVars.filter((name) => !process.env[name]);
if (missingRequiredEnv.length > 0) {
    console.error(
        `Missing required environment variable(s): ${missingRequiredEnv.join(", ")}. Check your .env file (see .env.example).`
    );
    process.exit(1);
}

// Warn about optional feature variables without blocking server startup
if (!process.env.MAP_KEY) {
    console.warn(
        "Warning: MAP_KEY is not set. Geocoding and map rendering features may not work, though core pages remain available."
    );
}

const cloudinaryEnvVars = ["CLOUD_NAME", "CLOUD_API_KEY", "CLOUD_API_SECRET"];
const missingCloudinaryEnv = cloudinaryEnvVars.filter((name) => !process.env[name]);
if (missingCloudinaryEnv.length > 0) {
    console.warn(
        `Warning: Cloudinary is not fully configured (missing: ${missingCloudinaryEnv.join(", ")}). Image upload and storage features may not work.`
    );
}

// Dependencies
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const { getListingImage } = require("./utils/listingImage.js");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingsRoute = require("./routes/listing.js");
const reviewsRoute = require("./routes/review.js");
const userRoute = require("./routes/user.js");

//Config 
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
    mongoUrl: process.env.ATLAS_URL,
    collectionName: "sessions",
    ttl: 14 * 24 * 60 * 60
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        maxAge: 14 * 24 * 60 * 60 * 1000
    }
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//Local Variable which is accessable by ejs
app.use((req,res,next) =>{
    res.locals.Success = req.flash("Success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    res.locals.getListingImage = getListingImage;
    next();
});

app.get("/", (req, res) =>{
    res.send("Hi this is root!!!");
});

app.use("/listings", listingsRoute);
app.use("/listings/:id/reviews", reviewsRoute);
app.use("/", userRoute);

// APPLICATION STARTUP
const PORT = process.env.PORT || 8080;

async function startServer() {
    try {
        await mongoose.connect(process.env.ATLAS_URL);

        console.log("Connection Established With DB!!!");

        app.listen(PORT, () => {
            console.log(`WanderLust is running on port ${PORT}`);
        });

    } catch (err) {
        console.error("Unable to connect to MongoDB:", err);
        process.exit(1);
    }
}

startServer();

// ERROR HANDLING
app.all("/*splat", (req,res,next) =>{
    next(new ExpressError(400,"Page Not Found!!"));
});

app.use((err,req,res,next)  =>{
    let{ statusCode = 500, message = "Something Went Wrong"} = err;
    res.status(statusCode).render("./listings/errors.ejs",{message})
});
