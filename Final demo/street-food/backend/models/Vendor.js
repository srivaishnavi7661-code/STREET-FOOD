const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true
    },
    city: {
        type: String,
        trim: true
    },
    coordinates: {
        lat: {
            type: Number,
            required: [true, 'Latitude is required']
        },
        lng: {
            type: Number,
            required: [true, 'Longitude is required']
        }
    }
}, { _id: false });

const vendorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Vendor name is required'],
        trim: true,
        maxlength: 100
    },
    cuisineType: {
        type: String,
        required: [true, 'Cuisine type is required'],
        trim: true,
        enum: [
            'Indian',
            'Chinese',
            'Italian',
            'Mexican',
            'Japanese',
            'Thai',
            'American',
            'Mediterranean',
            'Street Food',
            'Desserts',
            'Beverages',
            'Other'
        ]
    },
    location: {
        type: locationSchema,
        required: [true, 'Location is required']
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);
