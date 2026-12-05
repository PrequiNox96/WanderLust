const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

async function main(){
    const mongoUrl = process.env.ATLAS_URl;
    await mongoose.connect(mongoUrl);
};


main()
    .then(() =>{
    console.log("connection established!!!");
    })
    .catch(() =>{
        console.log("Somthing went wrong");
    });





const initDB = async () => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=> ({...obj, owner: "6a8ee35f11b69ae771990c68"}));
    await Listing.insertMany(initData.data);
    console.log("data initialized complete");
};
initDB();
