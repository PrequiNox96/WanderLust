// Getting envirnoment variables
if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
}

// Dependencies
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js"); //custom file
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");//custom file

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

const sessionOptions = {
    secret: process.env.SECRET,//updated
    resave: false,
    saveUninitialized: true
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
    next();
});


app.get("/", (req, res) =>{
    res.send("Hi this is root!!!");
});


app.use("/listings", listingsRoute);//???
app.use("/listings/:id/reviews", reviewsRoute);
app.use("/", userRoute);


// main()
//     .then(() =>{
//     console.log("Connection Established With DB!!!");
//     })
//     .catch((err) =>{
//         console.log("Somthing Went Wrong",err);
//     });

// async function main(){

//     const mongoUrl = process.env.ATLAS_URL;
//     await mongoose.connect(mongoUrl);
// }
// // App Starting Point
// app.listen(8080, () =>{
//     console.log("listening on port 8080");
// });


// APPLICATION STARTUP
const PORT = process.env.PORT || 8080;

async function startServer() {
    try {
        // First, connect to MongoDB
        await mongoose.connect(process.env.ATLAS_URL);

        console.log("Connection Established With DB!!!");

        // Start Express only after successful DB connection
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
// app.all("/*splat", (req,res,next) =>{
//     // console.log("404 REQUEST:", req.method, req.originalUrl);
//     next(new ExpressError(400,"Page Not Found!!"));
// });


// app.use((err,req,res,next)  =>{
//     let{ statusCode = 500, message = "Something Went Wrong"} = err;
//     res.status(statusCode).render("./listings/errors.ejs",{message})
// });
