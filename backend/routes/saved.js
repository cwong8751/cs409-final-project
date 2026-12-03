const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Listing = require('../models/Listing');

const router =
express.Router();

// citation:
// https://expressjs.com/en/guide/routing.html
// https://mongoosejs.com/docs/populate.html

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

// https://www.mongodb.com/docs/manual/reference/operator/query/ne/
// https://www.mongodb.com/docs/manual/reference/operator/update/push/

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

// https://www.mongodb.com/docs/manual/reference/operator/update/pull/
// https://mongoosejs.com/docs/timestamps.html

// DELETE /api/saved/:listingId -> un-save a listing
router.delete('/:listingId', async (req, res) => {
    try {
        const { listingId } = req.params;

        if (!mongoose.isValidObjectId(listingId)) {
            return res.status(400).json({ error: 'Invalid listing id' });
        }

        const result = await User.updateOne({ _id: req.user._id, 'savedListings.listing': listingId },
            { $pull: { savedListings: { listing:listingId } } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Listing was not saved' });
        }

        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// https://www.mongodb.com/docs/manual/reference/operator/update/positional/

// PATCH /api/saved/:listingId -> update the note on a saved listing
router.patch('/:listingId', async (req, res) => {
    try {
        const { listingId } = req.params;
        const notes = req.body?.notes;

        if (!mongoose.isValidObjectId(listingId)) {
            return res.status(400).json({ error: "Invalid listing Id" });
        }
        if (typeof notes !== 'string' || notes.length > 300) {
            return res.status(400).json({ error: 'Notes must be text, 300 characters max' });
        }

        const result = await User.updateOne( { _id: req.user._id, 'savedListings.listing' : listingId}, 
            { $set: { 'savedListings.$.notes': notes} }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Listing is not saved' });
        }

        res.json({ message: 'Notes updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;