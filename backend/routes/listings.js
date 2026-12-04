const express = require('express');
const Listing = require('../models/Listing');
const router = express.Router();

// get all listings (for search and browse)
router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find();
    res.json(listings);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve listings',
    });
  }
});

module.exports = router;