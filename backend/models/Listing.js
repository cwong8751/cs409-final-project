const mongoose = require('mongoose');
const { Schema } = mongoose;

const ListingSchema = new Schema(
  {
    // mongoose generates a default _id field of type ObjectId. 
    lister: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Listing title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 3000,
    },
    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    utilitiesIncluded: {
      type: Boolean,
      default: false,
    },
    availableFrom: {
      type: Date,
      required: true,
    },
    availableTo: {
      type: Date,
      required: true
    }, 
    bedrooms: {
      type: Number,
      required: true,
      min: 0, // 0 = studio
    },
    bathrooms: {
      type: Number,
      required: true,
      min: 0.5,
    },
    squareFeet: {
      type: Number,
      min: 0,
    },
    maxTenants: {
      type: Number,
      min: 1,
    },
    distanceFromCampus: {
      type: Number, // miles from the Main Quad
      min: 0,
    },
    genderPreference: {
      type: String,
      enum: ['any', 'women', 'men', 'coed'],
      default: 'any',
    },
    address: {
      type: String,
      required: true 
    },
    images: {
      type: [
        {
        url: { type: String, required: true },
        publicId: {type: String, required: true},
        caption: { type: String, default: '' },
      },
      ],
      validate: [(arr) => arr.length <= 9, 'Maximum 9 images per listing'],
    },
    status: {
      type: String,
      enum: ['active', 'pending', 'rented', 'archived'],
      default: 'active',
      index: true,
    },
    permalink: {
      type: String,
      default: null,
      required: false 
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', ListingSchema);