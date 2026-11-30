import mongoose from 'mongoose';

const PropertySchema = new mongoose.Schema(
  {
    refCode: {
      type: String,
      default: () => `AS-${Math.floor(2000 + Math.random() * 8000)}`,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be greater than 0'],
    },
    type: {
      type: String,
      enum: ['House', 'Apartment', 'Townhouse', 'Cottage'],
      default: 'House',
    },
    status: {
      type: String,
      enum: ['For Sale', 'Under Offer', 'Sold'],
      default: 'For Sale',
    },
    architect: {
      type: String,
      default: 'Studio Alder',
      trim: true,
    },
    yearBuilt: {
      type: Number,
      default: 2023,
    },
    beds: {
      type: Number,
      required: true,
      min: 0,
    },
    baths: {
      type: Number,
      required: true,
      min: 1,
    },
    sqft: {
      type: Number,
      required: true,
      min: 100,
    },
    image: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Property || mongoose.model('Property', PropertySchema);
