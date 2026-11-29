const mongoose = require('mongoose');
const { Schema } = mongoose;

const ListingSchema = new Schema(
  {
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
    propertyType: {
      type: String,
      enum: ['apartment', 'house', 'studio', 'shared_room', 'sublease'],
      required: true,
    },


    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    utilitiesIncluded: {
      type: Boolean,
      default: false,
    },
    availableFrom: {
      type: Date,
      required: true,
    },
    leaseTermMonths: {
      type: Number,
      min: 1,
      default: 12,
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
    maxTenants: {
      type: Number,
      required: true,
      min: 1,
      index: true,
    },
    squareFeet: {
      type: Number,
      min: 0,
    },


    address: {
      street: { type: String, required: true, trim: true },
      unit: { type: String, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      zipCode: { type: String, required: true, trim: true },
    },

    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    
    distanceFromCampus: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },


    amenities: [
      {
        type: String,
        trim: true,
      },
    ],
    petFriendly: {
      type: Boolean,
      default: false,
    },
    furnished: {
      type: Boolean,
      default: false,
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
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', ListingSchema);