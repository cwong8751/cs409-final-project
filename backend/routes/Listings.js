const express = require("express");
const router = express.Router();
const Listing = require('../models/Listing');
const mongoose = require("mongoose");
const upload = require("../middleware/upload");
const { cloudinary, uploadToCloudinary } = require("../config/cloudinary");
const requireAuth = require("../middleware/auth");

// handle the 9 image upload 
function handleUpload(req, res, next) {
    upload.array("images", 9)(req, res, (err) => {
        if (err) return res.status(400).json({ error: err.message });
        next();
    });
}

// check if the request is sent by the same person owning the listing, if not reject it 
async function requireListingOwner(req, res, next) {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ error: "Invalid listing id" });
    }

    try {
        const listing = await Listing.findById(id);

        if (!listing) {
            return res.status(404).json({ error: "Listing not found" });
        }

        if (listing.lister.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: "You can only modify your own listings" });
        }

        req.listing = listing;
        next();
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

// citation: 
// https://dev.to/devtanmay/building-basic-crud-routes-in-express-with-mongodb-46o8

// create a new listing 
// nov 30 postman simple test ok 
router.post("/", requireAuth, handleUpload, async (req, res) => {
    try {

        // the lister is always the logged-in user, never taken from the request body
        const lister = req.user._id;
        const title = req.body.title;
        const description = req.body.description;
        const monthlyRent = req.body.monthlyRent;
        const availableFrom = req.body.availableFrom;
        const availableTo = req.body.availableTo;
        const bedrooms = req.body.bedrooms;
        const bathrooms = req.body.bathrooms;
        const squareFeet = req.body.squareFeet;
        const address = req.body.address;
        const status = req.body.status;

        if (title == null || description == null || monthlyRent == null || availableFrom == null || availableTo == null || squareFeet == null || address == null) {
            res.status(400).json({ error: "400 Bad Request: title, description, rent, availability dates, unit square feet or address missing." });
            return;
        }

        // upload images only after validation passes, so bad requests don't leave orphaned images on cloudinary
        const uploadedImages = await Promise.all(
            (req.files || []).map((f) => uploadToCloudinary(f.buffer))
        );
        const images = uploadedImages.map((r) => ({ url: r.secure_url, publicId: r.public_id }));

        const newListing = new Listing({
            lister, title, description, monthlyRent, availableFrom, availableTo,
            bedrooms, bathrooms, squareFeet, address, status, images
        }
        );

        const result = await newListing.save();

        res.status(201).json(result);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
})

// get all listings 
router.get("/", async (req, res) => {
    try {
        // chain queries
        // https://mongoosejs.com/docs/api/query.html
        var queryWhere = req.query.where;
        var querySort = req.query.sort;
        var querySelect = req.query.select;
        var querySkip = req.query.skip;
        var queryLimit = req.query.limit;
        var queryCount = req.query.count;

        try {
            if (queryWhere) { queryWhere = JSON.parse(req.query.where); } else { queryWhere = {}; }
            if (querySort) { querySort = JSON.parse(req.query.sort); } else { querySort = {}; }
            if (querySelect) { querySelect = JSON.parse(req.query.select); } else { querySelect = {}; }
            if (querySkip) { querySkip = parseInt(req.query.skip); }
            if (queryLimit) { queryLimit = parseInt(req.query.limit); }
        }
        catch (err) {
            return res.status(400).json({
                message: "error in query parameters",
                error: "error in query parameters"
            });
        }

        if (queryCount) {
            // count documents how to use 
            // https://www.geeksforgeeks.org/mongodb/mongoose-countdocuments-function/
            const countNum = await Listing.countDocuments(queryWhere);
            return res.json({
                data: countNum
            });
        }


        const listings = await Listing.find(queryWhere).sort(querySort).select(querySelect).skip(querySkip).limit(queryLimit);
        return res.json({ data: listings });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }

});

// get one single listing 
router.get("/:id", async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ error: "Invalid listing id" });
    }

    try {
        const listing = await Listing.findById(id);

        if (!listing) {
            return res.status(404).json({ error: "Listing not found" });
        }

        return res.json({ data: listing });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

// update a listing (lister only). images are not changed here.
const UPDATABLE_FIELDS = [
    "title", "description", "monthlyRent", "utilitiesIncluded", "availableFrom", "availableTo",
    "bedrooms", "bathrooms", "squareFeet", "address", "status",
];

router.put("/:id", requireAuth, requireListingOwner, async (req, res) => {
    try {
        const listing = req.listing;

        // listers and images can't be updated, all others are ok. 
        for (const field of UPDATABLE_FIELDS) {
            if (req.body[field] !== undefined) listing[field] = req.body[field];
        }

        const result = await listing.save();
        return res.json({ data: result });
    }
    catch (err) {
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ error: err.message });
        }
        return res.status(500).json({ error: err.message });
    }
});

// delete a listing
router.delete("/:id", requireAuth, requireListingOwner, async (req, res) => {
    try {
        const listing = req.listing;

        await listing.deleteOne();

        const cleanup = await Promise.allSettled(
            listing.images
                .filter((img) => img.publicId)
                .map((img) => cloudinary.uploader.destroy(img.publicId))
        );

        cleanup
            .filter((c) => c.status === "rejected")
            .forEach((c) => console.error("Image cleanup failed:", c.reason));

        return res.status(204).send();
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
