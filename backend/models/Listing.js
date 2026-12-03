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
    // address: {
    //   street: { type: String, required: true, trim: true },
    //   unit: { type: String, trim: true },
    //   city: { type: String, required: true, trim: true },
    //   state: { type: String, required: true, trim: true },
    //   zipCode: { type: String, required: true, trim: true },
    // },
    // for now, address is a string. 
    address: {
      type: String,
      required: true 
    },
    images: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
      },
    ],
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