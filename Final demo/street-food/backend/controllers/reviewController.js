const Review = require('../models/Review');
const mongoose = require('mongoose');

// Create a new review (supports both authenticated and anonymous users)
exports.createReview = async (req, res) => {
    try {
        const { vendorId, content, rating, guestName } = req.body;

        // Check if user is authenticated
        let userId = null;
        let userName = 'Guest';

        if (req.user) {
            userId = req.user.id;
            userName = req.user.username;
        }

        if (!vendorId || !content) {
            return res.status(400).json({ message: 'Vendor ID and content are required' });
        }

        // Accept both MongoDB ObjectId and simple string/number IDs
        let finalVendorId = vendorId;
        if (mongoose.Types.ObjectId.isValid(vendorId) && vendorId.length === 24) {
            // It's a valid MongoDB ObjectId
            finalVendorId = new mongoose.Types.ObjectId(vendorId);
        }
        // Otherwise use as-is (for numeric/string IDs from frontend)

        // Use guestName if provided, otherwise use 'Guest'
        const finalUserName = guestName ? guestName.trim() : (userId ? userName : 'Guest');

        const review = new Review({
            vendorId: finalVendorId,
            userId,
            userName: finalUserName,
            guestName: guestName && !userId ? guestName.trim() : null,
            content,
            rating: rating || 5
        });

        await review.save();
        res.status(201).json(review);
    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({ message: 'Failed to create review' });
    }
};

// Get all reviews for a vendor (sorted by newest first)
exports.getVendorReviews = async (req, res) => {
    try {
        const { vendorId } = req.params;

        // Accept both MongoDB ObjectId and simple string/number IDs
        let finalVendorId = vendorId;
        if (mongoose.Types.ObjectId.isValid(vendorId) && vendorId.length === 24) {
            finalVendorId = new mongoose.Types.ObjectId(vendorId);
        }

        const reviews = await Review.find({ vendorId: finalVendorId })
            .sort({ createdAt: -1 })
            .select('-userId');

        res.status(200).json(reviews);
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ message: 'Failed to fetch reviews' });
    }
};

// Get all community reviews with sorting
exports.getCommunityReviews = async (req, res) => {
    try {
        const { sort } = req.query;
        let sortOption = { createdAt: -1 }; // default: latest

        if (sort === 'trending') {
            sortOption = { likes: -1 };
        } else if (sort === 'top') {
            sortOption = { rating: -1 };
        }

        const reviews = await Review.find()
            .sort(sortOption)
            .select('-userId')
            .limit(50);

        res.status(200).json(reviews);
    } catch (error) {
        console.error('Error fetching community reviews:', error);
        res.status(500).json({ message: 'Failed to fetch community reviews' });
    }
};

// Like a review
exports.likeReview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid review ID' });
        }

        const review = await Review.findByIdAndUpdate(
            id,
            { $inc: { likes: 1 } },
            { new: true }
        );

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        res.status(200).json(review);
    } catch (error) {
        console.error('Error liking review:', error);
        res.status(500).json({ message: 'Failed to like review' });
    }
};
