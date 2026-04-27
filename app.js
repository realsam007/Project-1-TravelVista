if(process.env.NODE_ENV!="production"){
    require('dotenv').config();
}

require('dotenv').config();


const express = require('express');
const { default: mongoose } = require('mongoose');
const app = express();

const Listing = require('./models/listing')
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync')
const ExpressError = require('./utils/ExpressError');
const {listingSchema} = require('./schema.js');
const Review = require('./models/review.js');
const {reviewSchema} = require('./schema.js');
const session=require('express-session');
const flash=require('connect-flash');
const passport=require('passport');
const LocalStrategy=require('passport-local');
const User=require('./models/user.js');
const MongoStore=require('connect-mongo').default;


const listingRouter=require('./routes/listing.js');
const reviewRouter=require('./routes/review.js');
const userRouter=require('./routes/user.js');


const dbUrl=process.env.ATLASDB_URL;


const store=MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret:process.env.SECRET,
    },
    touchAfter:24*3600
});
store.on("ERROR",()=>{
    console.log("Error in Mongo Session Store",err);
});

const sessionOptions={
    store:store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie:{
        expires:Date.now() + 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly:true,
    },
};


app.use(session(sessionOptions));
app.use(flash());

//passport
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//Local variable to use flash in ejs
app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
})

async function main() {
    await mongoose.connect(dbUrl);
}

main().then(() => {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.log(err);
})

app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, '/public')));





// app.get('/', (req, res) => {
//     res.send("Hi! I am Root");
// })

// app.get('/demouser',async(req,res)=>{
//     let fakeUser=new User({
//         email: "student@gmail.com",
//         username:"sigma-student"
//     });

//   let registeredUser=await User.register(fakeUser,"helloworld");
//   res.send(registeredUser);
// })

//Routes
app.use('/listings',listingRouter);
app.use('/listings/:id/reviews',reviewRouter);
app.use("/",userRouter);


//Error Handling
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
})

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something Went Wrong!" } = err;
    res.status(statusCode).render('error.ejs', { err });
    // res.status(statusCode).send(message);
})



const port = 3000;
app.listen(port, () => {
    console.log(`Server is Listening on port ${port}`);
})





















// app.get('/testListing',async (req,res)=>{
//     let sampleListing=new Listing({
//         title:"My New Villa",
//         description:"By The Beach",
//         price: 1200,
//         location: "Calangute,Goa",
//         country:"India"
//     })
//     await sampleListing.save().then(()=>{
//         console.log("Sample Listing Was Saved");
//         res.send("Successfull Testing");
//     })
// })