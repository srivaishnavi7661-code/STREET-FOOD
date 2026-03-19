const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    vendorId: {
        type: mongoose.Schema.Types.Mixed, // Accept both ObjectId and string/number IDs
        ref: 'Vendor',
        required: [true, 'Vendor ID is required']
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null // Allow null for anonymous reviews
    },
    userName: {
        type: String,
        required: [true, 'User name is required'],
        trim: true,
        default: 'Guest'
    },
    guestName: {
        type: String,
        trim: true,
        default: null // Optional name for anonymous users
    },
    content: {
        type: String,
        required: [true, 'Review content is required'],
        trim: true,
        maxlength: 500
    },
    likes: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        default: 5
    }
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
