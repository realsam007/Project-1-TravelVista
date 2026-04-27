const express=require('express');
const router=express.Router();
const Listing = require('../models/listing')
const wrapAsync = require('../utils/wrapAsync')
const ExpressError = require('../utils/ExpressError');
const {listingSchema} = require('../schema.js');
const {reviewSchema} = require('../schema.js');
const mongoose = require('mongoose');
const {isLoggedIn, isOwner,validateListing}=require('../_middleware.js');
const multer  = require('multer');
const {storage}=require("../cloudConfig.js");
const upload=multer({storage})



const listingController=require('../controllers/listings.js');


//Listings 
//Index Route
router
.route("/")
.get(wrapAsync(listingController.index))
.post(isLoggedIn,upload.single('listing[image]'), validateListing,wrapAsync(listingController.createListing));

//New Route
router.get('/new',isLoggedIn,listingController.renderNewForm );


//Edit Route
router.get("/:id/edit",isLoggedIn,isOwner, wrapAsync(listingController.getEditForm))



router.route("/:id")
.get(wrapAsync(listingController.showListing))
.put(validateListing,
    isLoggedIn,
    isOwner,
    upload.single('listing[image]'),
     wrapAsync(listingController.updateListing))
.delete(isLoggedIn,isOwner,wrapAsync(listingController.deleteListing))



module.exports = router;