const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Listing = require('../models/Listing');

const router =
express.Router();

// GET /api/saved -> all of the logged-in user's saved listings
router.get('/', async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
        .populate('savedListings.listing');

        // if a listing was deleted after being saved, populate gices null, so skip those
        const saved = user.savedListings.filter((s) => s.listing !== null);

        res.json({ data: saved });
    } catch (err) {
        res.status(500).json({error: err.message});
    }
});

// POST /api/saved/:listingId -> save a listing
router.post('/:listingId', async(req, res) => {
    try {
    const { listingId } = req.params;
    const notes = req.body?.notes ?? '';

    if (!mongoose.isValidObjectId(listingId)) {
        return res.status(400).json({error: 'Invalid listing id'});
    }
    if (typeof notes !== 'string') {
        return res.status(400).json({error: 'Notes must be text'});
    }

    const listingExists = await Listing.exists({_id: listingId});
    if (!listingExists) {
        return res.status(404).json({error: 'Listing not found'});
    }

    const result = await User.updateOne({ _id: req.user._id, 'savedListings.listing': {$ne: listingId} },
        { $push: {
            savedListings: { listing: listingId, notes} } }
    );

    if (result.modifiedCount === 0) {
        return res.status(409).json({
            error: 'Listing already saved' });
    }

    res.status(201).json({ message: 'Listing saved' });
} catch(err) {
    res.status(500).json({ error: err.message });
}
});



module.exports = router;