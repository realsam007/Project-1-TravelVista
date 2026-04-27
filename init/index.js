const mongoose=require('mongoose');
const initData=require("./data.js");
const Listing=require("../models/listing.js")

const mongo_url="mongodb://127.0.0.1:27017/travelvista";

async function main(){
    await mongoose.connect(mongo_url);
}

main().then(()=>{
    console.log("Connected to MongoDB");
}).catch((err)=>{
    console.log(err);
})

const initDB=async()=>{
    await Listing.deleteMany({});
   initData.data= initData.data.map((obj)=>({ ...obj,owner:"69d4890cde48258e66988cd0"}));
    await Listing.insertMany(initData.data);
    console.log("Data Initialised");
}
initDB();