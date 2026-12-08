
const express = require('express');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const Listing = require('../models/Listing');
const User = require('../models/User');

const router = express.Router();

// message sending
// https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs/routes
router.post('/', async (req, res) => {
  try {
    const { listingId, receiverId, content } = req.body;
    const senderId = req.user._id;

    if (
      !mongoose.isValidObjectId(listingId) ||
      !mongoose.isValidObjectId(receiverId) ||
      typeof content !== 'string' ||
      !content.trim() ||
      content.length > 2000
    ) {
      return res.status(400).json({
        error: 'Invalid message information',
      });
    }

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({
        error: 'Listing not found',
      });
    }

    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({
        error: 'You cannot message yourself',
      });
    }

    if (
      listing.lister.toString() !== senderId.toString() &&
      listing.lister.toString() !== receiverId.toString()
    ) {
      return res.status(403).json({
        error: 'Conversation must include the lister',
      });
    }
    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        error: 'Receiver not found'
      });
    }

    const message = await Message.create({
      listing: listingId,
      sender: senderId,
      receiver: receiverId,
      content: content.trim(),
    });

    await message.populate('sender', 'firstName lastName');
    await message.populate('receiver', 'firstName lastName');
    await message.populate('listing', 'title');
    res.status(201).json(message);

  } catch (error) {
    res.status(500).json({
      error: 'Failed to send message',
    });
  }
});

// retrieving messages for a logged-in user
router.get('/', async (req, res) => {
  try {
    const userId = req.user._id;

    const messages = await Message.find({
      $or: [
        { sender: userId },
        { receiver: userId },
      ],
    })
      .populate('sender', 'firstName lastName')
      .populate('receiver', 'firstName lastName')
      .populate('listing', 'title')
      // https://mongoosejs.com/docs/api/query.html#Query.prototype.sort()
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve messages',
    });
  }
});

// get convo for a listing and another user
router.get(
  '/conversation/:listingId/:otherUserId',
  async (req, res) => {
    try {
      const { listingId, otherUserId } = req.params;
      const userId = req.user._id;

      if (
        !mongoose.isValidObjectId(listingId) ||
        !mongoose.isValidObjectId(otherUserId)
      ) {
        return res.status(400).json({
          error: 'Invalid conversation information',
        });
      }

      const messages = await Message.find({
        listing: listingId,
        $or: [
          { sender: userId, receiver: otherUserId },
          { sender: otherUserId, receiver: userId },
        ],
      }).sort({ createdAt: 1 });

      res.json(messages);
    } catch (error) {
      res.status(500).json({
        error: 'Failed to retrieve conversation',
      });
    }
  }
);

router.patch('/conversation/:listingId/:otherUserId/read', async (req, res) => {
  try {
    const { listingId, otherUserId } = req.params;

    if (
      !mongoose.isValidObjectId(listingId) ||
      !mongoose.isValidObjectId(otherUserId)
    ) {
      return res.status(400).json({
        error: 'Invalid conversation information'
      });
    }

    const result = await Message.updateMany(
      {
        listing: listingId,
        sender: otherUserId,
        receiver: req.user._id,
        read: false
      },
      { $set: { read: true } }
    );

    res.json({ markedRead: result.modifiedCount });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to mark messages as read'
    });
  }
});

module.exports = router;
