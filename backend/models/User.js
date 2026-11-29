const mongoose = require('mongoose');
const { Schema } = mongoose;

const SavedListingSchema = new Schema(
  {
    listing: {
      type: Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    notes: {
      type: String,
      maxlength: 300,
      default: '',
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const UserSchema = new Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // Prevents password hash from being returned in queries by default
    },
    phone: {
      type: String,
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['student', 'landlord', 'admin'],
      default: 'student',
    },
    // Bookmarked / saved listings (Sal's feature)
    savedListings: [SavedListingSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);